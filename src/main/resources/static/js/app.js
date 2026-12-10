(() => {
    'use strict';

    const state = {
        page: 0,
        size: 8,
        search: '',
        totalPages: 0,
        totalElements: 0,
        lastPageSize: 0
    };

    const tbody = document.getElementById('usersTableBody');
    const searchInput = document.getElementById('searchInput');
    const pageInfo = document.getElementById('pageInfo');
    const prevItem = document.getElementById('prevItem');
    const nextItem = document.getElementById('nextItem');
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');
    const btnNuevo = document.getElementById('btnNuevo');
    const createForm = document.getElementById('createForm');
    const editForm = document.getElementById('editForm');
    const deleteName = document.getElementById('deleteName');
    const deleteGmail = document.getElementById('deleteGmail');
    const btnConfirmDelete = document.getElementById('btnConfirmDelete');
    const deleteAlert = document.querySelector('[data-delete-alert]');

    const createModal = new bootstrap.Modal(document.getElementById('createModal'));
    const editModal = new bootstrap.Modal(document.getElementById('editModal'));
    const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));

    /* ------------------------- Utilidades de UI ------------------------- */

    function showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const el = document.createElement('div');
        el.className = `toast align-items-center text-bg-${type} border-0`;
        el.setAttribute('role', 'alert');
        el.setAttribute('aria-live', 'assertive');
        el.setAttribute('aria-atomic', 'true');
        el.innerHTML = '<div class="d-flex">' +
            '<div class="toast-body"></div>' +
            '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>' +
            '</div>';
        el.querySelector('.toast-body').textContent = message;
        container.appendChild(el);
        const toast = new bootstrap.Toast(el, {delay: 3500});
        el.addEventListener('hidden.bs.toast', () => el.remove());
        toast.show();
    }

    function clearErrors(form) {
        form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
        form.querySelectorAll('[data-error-for]').forEach((el) => (el.textContent = ''));
        const alert = form.querySelector('[data-form-alert]');
        if (alert) {
            alert.classList.add('d-none');
            alert.textContent = '';
        }
    }

    function showFormErrors(form, data) {
        const errors = data && data.errors ? data.errors : {};
        let shown = false;

        Object.entries(errors).forEach(([field, message]) => {
            const input = form.elements.namedItem(field);
            if (input) {
                input.classList.add('is-invalid');
                shown = true;
            }
            const slot = form.querySelector(`[data-error-for="${field}"]`);
            if (slot) {
                slot.textContent = message;
                shown = true;
            }
        });

        if (!shown) {
            const alert = form.querySelector('[data-form-alert]');
            alert.textContent = (data && data.message) || 'No se pudo completar la operación.';
            alert.classList.remove('d-none');
        }
    }

    async function sendJson(url, method, payload) {
        const response = await fetch(url, {
            method,
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload)
        });
        let data = null;
        if (response.status !== 204) {
            data = await response.json().catch(() => null);
        }
        return {response, data};
    }

    function setBusy(form, busy) {
        const button = form.querySelector('[type="submit"]');
        if (!button) return;
        button.disabled = busy;
        if (busy) {
            button.dataset.originalHtml = button.innerHTML;
            button.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Guardando...';
        } else if (button.dataset.originalHtml) {
            button.innerHTML = button.dataset.originalHtml;
        }
    }

    /* ------------------------- Tabla y paginación ------------------------- */

    function cell(text, className = '') {
        const td = document.createElement('td');
        td.textContent = text;
        if (className) td.className = className;
        return td;
    }

    function actionButton(action, user, color, icon, label) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `btn btn-sm btn-outline-${color} ms-1`;
        button.dataset.action = action;
        button.dataset.id = user.id;
        button.dataset.name = user.name;
        button.dataset.gmail = user.gmail;
        button.title = label;
        button.setAttribute('aria-label', `${label}: ${user.name}`);
        button.innerHTML = `<i class="bi ${icon}"></i>`;
        return button;
    }

    function renderTable(users) {
        tbody.replaceChildren();

        if (users.length === 0) {
            const tr = document.createElement('tr');
            tr.className = 'empty-row';
            const td = document.createElement('td');
            td.colSpan = 5;
            td.className = 'text-center text-muted';
            td.textContent = state.search
                ? 'No se encontraron usuarios para esa búsqueda.'
                : 'No hay usuarios registrados. Crea el primero con el botón "Nuevo usuario".';
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        users.forEach((user) => {
            const tr = document.createElement('tr');
            tr.appendChild(cell(user.id, 'text-muted fw-semibold'));
            tr.appendChild(cell(user.name, 'fw-semibold'));
            tr.appendChild(cell(user.gmail));

            const passwordTd = document.createElement('td');
            const badge = document.createElement('span');
            badge.className = 'badge text-bg-light border';
            badge.title = 'Contraseña protegida con BCrypt';
            badge.textContent = '••••••';
            const lock = document.createElement('i');
            lock.className = 'bi bi-lock-fill me-1';
            badge.prepend(lock);
            passwordTd.appendChild(badge);
            tr.appendChild(passwordTd);

            const actionsTd = document.createElement('td');
            actionsTd.className = 'text-end';
            actionsTd.appendChild(actionButton('edit', user, 'warning', 'bi-pencil-square', 'Editar'));
            actionsTd.appendChild(actionButton('delete', user, 'danger', 'bi-trash3', 'Eliminar'));
            tr.appendChild(actionsTd);

            tbody.appendChild(tr);
        });
    }

    function renderPagination() {
        const hasPrev = state.page > 0;
        const hasNext = state.page + 1 < state.totalPages;

        prevItem.classList.toggle('disabled', !hasPrev);
        nextItem.classList.toggle('disabled', !hasNext);
        btnPrev.disabled = !hasPrev;
        btnNext.disabled = !hasNext;

        if (state.totalElements === 0) {
            pageInfo.textContent = 'Sin resultados';
            return;
        }

        const from = state.page * state.size + 1;
        const to = from + state.lastPageSize - 1;
        pageInfo.textContent = `Mostrando ${from}–${to} de ${state.totalElements} · Página ${state.page + 1} de ${state.totalPages}`;
    }

    async function loadUsers() {
        const params = new URLSearchParams({page: state.page, size: state.size});
        if (state.search) params.set('search', state.search);

        try {
            const response = await fetch(`/api/users?${params}`);
            if (!response.ok) throw new Error('respuesta ' + response.status);

            const data = await response.json();

            // Si la página actual quedó vacía tras un borrado, retrocede una página.
            if (data.content.length === 0 && data.totalElements > 0 && state.page > 0) {
                state.page -= 1;
                return loadUsers();
            }

            state.totalPages = data.totalPages;
            state.totalElements = data.totalElements;
            state.lastPageSize = data.content.length;
            renderTable(data.content);
            renderPagination();
        } catch (error) {
            tbody.replaceChildren();
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 5;
            td.className = 'text-center text-danger py-4';
            td.textContent = 'No se pudieron cargar los usuarios. Revisa que el servidor esté en marcha.';
            tr.appendChild(td);
            tbody.appendChild(tr);
            pageInfo.textContent = 'Error de conexión';
            showToast('No se pudieron cargar los usuarios.', 'danger');
        }
    }

    /* ------------------------- Modales ------------------------- */

    function openCreate() {
        createForm.reset();
        clearErrors(createForm);
        createModal.show();
    }

    function openEdit(user) {
        clearErrors(editForm);
        editForm.elements.namedItem('id').value = user.id;
        editForm.elements.namedItem('name').value = user.name;
        editForm.elements.namedItem('gmail').value = user.gmail;
        editForm.elements.namedItem('password').value = '';
        editModal.show();
    }

    function openDelete(user) {
        deleteAlert.classList.add('d-none');
        deleteAlert.textContent = '';
        deleteName.textContent = user.name;
        deleteGmail.textContent = user.gmail;
        btnConfirmDelete.dataset.id = user.id;
        btnConfirmDelete.disabled = false;
        btnConfirmDelete.innerHTML = '<i class="bi bi-trash3 me-1"></i>Eliminar';
        deleteModal.show();
    }

    /* ------------------------- Eventos ------------------------- */

    btnNuevo.addEventListener('click', openCreate);

    tbody.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const user = {
            id: Number(button.dataset.id),
            name: button.dataset.name,
            gmail: button.dataset.gmail
        };

        if (button.dataset.action === 'edit') openEdit(user);
        if (button.dataset.action === 'delete') openDelete(user);
    });

    createForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearErrors(createForm);

        const payload = {
            name: createForm.elements.namedItem('name').value,
            gmail: createForm.elements.namedItem('gmail').value,
            password: createForm.elements.namedItem('password').value
        };

        setBusy(createForm, true);
        try {
            const {response, data} = await sendJson('/api/users', 'POST', payload);
            if (!response.ok) {
                showFormErrors(createForm, data);
                return;
            }
            createModal.hide();
            createForm.reset();
            state.page = 0;
            await loadUsers();
            showToast('Usuario creado correctamente.');
        } catch (error) {
            showFormErrors(createForm, {message: 'No se pudo conectar con el servidor.'});
        } finally {
            setBusy(createForm, false);
        }
    });

    editForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearErrors(editForm);

        const id = editForm.elements.namedItem('id').value;
        const payload = {
            name: editForm.elements.namedItem('name').value,
            gmail: editForm.elements.namedItem('gmail').value,
            password: editForm.elements.namedItem('password').value
        };

        setBusy(editForm, true);
        try {
            const {response, data} = await sendJson(`/api/users/${id}`, 'PUT', payload);
            if (!response.ok) {
                showFormErrors(editForm, data);
                return;
            }
            editModal.hide();
            await loadUsers();
            showToast('Usuario actualizado correctamente.');
        } catch (error) {
            showFormErrors(editForm, {message: 'No se pudo conectar con el servidor.'});
        } finally {
            setBusy(editForm, false);
        }
    });

    btnConfirmDelete.addEventListener('click', async () => {
        const id = btnConfirmDelete.dataset.id;
        btnConfirmDelete.disabled = true;
        btnConfirmDelete.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Eliminando...';

        try {
            const response = await fetch(`/api/users/${id}`, {method: 'DELETE'});
            if (!response.ok) {
                const data = await response.json().catch(() => null);
                deleteAlert.textContent = (data && data.message) || 'No se pudo eliminar el usuario.';
                deleteAlert.classList.remove('d-none');
                return;
            }
            deleteModal.hide();
            await loadUsers();
            showToast('Usuario eliminado correctamente.');
        } catch (error) {
            deleteAlert.textContent = 'No se pudo conectar con el servidor.';
            deleteAlert.classList.remove('d-none');
        } finally {
            btnConfirmDelete.disabled = false;
            btnConfirmDelete.innerHTML = '<i class="bi bi-trash3 me-1"></i>Eliminar';
        }
    });

    btnPrev.addEventListener('click', () => {
        if (state.page > 0) {
            state.page -= 1;
            loadUsers();
        }
    });

    btnNext.addEventListener('click', () => {
        if (state.page + 1 < state.totalPages) {
            state.page += 1;
            loadUsers();
        }
    });

    let searchTimer = null;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
            state.search = searchInput.value.trim();
            state.page = 0;
            loadUsers();
        }, 300);
    });

    document.querySelectorAll('.toggle-password').forEach((button) => {
        button.addEventListener('click', () => {
            const input = document.getElementById(button.dataset.target);
            const icon = button.querySelector('i');
            const isVisible = input.type === 'text';
            input.type = isVisible ? 'password' : 'text';
            icon.className = isVisible ? 'bi bi-eye' : 'bi bi-eye-slash';
        });
    });

    document.getElementById('createModal').addEventListener('shown.bs.modal', () => {
        document.getElementById('createName').focus();
    });

    document.getElementById('editModal').addEventListener('shown.bs.modal', () => {
        document.getElementById('editName').focus();
    });

    loadUsers();
})();
