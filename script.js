const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

function showToast(message, type = 'success') {
	let container = $('.toast-container');
	if (!container) {
		container = document.createElement('div');
		container.className = 'toast-container';
		document.body.appendChild(container);
	}

	const toast = document.createElement('div');
	toast.className = `toast toast-${type}`;
	toast.textContent = message;
	container.appendChild(toast);

	window.setTimeout(() => toast.classList.add('is-visible'), 20);
	window.setTimeout(() => {
		toast.classList.remove('is-visible');
		window.setTimeout(() => toast.remove(), 220);
	}, 2600);
}

function bindSidebar() {
	const menuToggle = $('#menuToggle');
	if (!menuToggle) return;

	menuToggle.addEventListener('click', () => {
		document.body.classList.toggle('sidebar-open');
	});
}

function setModalState(modal, backdrop, isOpen) {
	if (!modal || !backdrop) return;
	modal.hidden = !isOpen;
	backdrop.hidden = !isOpen;
	modal.setAttribute('aria-hidden', String(!isOpen));
	document.body.classList.toggle('modal-open', isOpen);
}

function initLogin() {
	const loginForm = $('#loginForm');
	if (!loginForm) return;

	loginForm.addEventListener('submit', (event) => {
		event.preventDefault();
		showToast('Đăng nhập thành công. Đang mở dashboard...');
		window.setTimeout(() => {
			window.location.href = 'dashboard.html';
		}, 650);
	});
}

function initRoomPage() {
	const roomSearch = $('#roomSearch');
	const roomTableBody = $('#roomsTableBody');
	const roomEmptyState = $('#roomEmptyState');
	const roomModal = $('#roomModal');
	const roomModalBackdrop = $('#roomModalBackdrop');
	const roomForm = $('#roomForm');
	if (!roomTableBody || !roomForm) return;
	let activeRoomRow = null;

	const openRoomModal = (row = null) => {
		activeRoomRow = row;
		if (!row) roomForm.reset();
		setModalState(roomModal, roomModalBackdrop, true);
	};
	const closeRoomModal = () => {
		activeRoomRow = null;
		setModalState(roomModal, roomModalBackdrop, false);
	};

	$('#addRoomBtn')?.addEventListener('click', () => openRoomModal());
	$('#quickAddBtn')?.addEventListener('click', () => openRoomModal());
	$('#closeRoomModalBtn')?.addEventListener('click', closeRoomModal);
	$('#cancelRoomModalBtn')?.addEventListener('click', closeRoomModal);
	roomModalBackdrop?.addEventListener('click', closeRoomModal);

	const applyFilter = () => {
		const keyword = (roomSearch?.value || '').trim().toLowerCase();
		let visibleCount = 0;

		$$('tr', roomTableBody).forEach((row) => {
			const text = (row.dataset.room || row.textContent).toLowerCase();
			const visible = text.includes(keyword);
			row.hidden = !visible;
			if (visible) visibleCount += 1;
		});

		if (roomEmptyState) roomEmptyState.hidden = visibleCount !== 0;
	};

	roomSearch?.addEventListener('input', applyFilter);

	roomTableBody.addEventListener('click', (event) => {
		const target = event.target;
		if (!(target instanceof HTMLElement)) return;

		const row = target.closest('tr');
		if (!row) return;

		if (target.closest('.action-edit')) {
			const cells = $$('td', row);
			$('#roomCode').value = cells[0].textContent.trim();
			$('#roomName').value = cells[1].textContent.trim();
			$('#roomArea').value = cells[2].textContent.trim();
			$('#roomCapacity').value = cells[3].textContent.trim();
			$('#roomCurrent').value = cells[4].textContent.trim();
			$('#roomStatus').value = cells[5].querySelector('.status')?.classList[1] || 'status-free';
			openRoomModal(row);
		}

		if (target.closest('.action-delete')) {
			const roomCode = row.querySelector('td')?.textContent.trim() || 'phòng này';
			if (confirm(`Xóa ${roomCode}?`)) {
				row.remove();
				applyFilter();
				showToast(`Đã xóa ${roomCode}.`, 'danger');
			}
		}
	});

	roomForm.addEventListener('submit', (event) => {
		event.preventDefault();

		const roomCode = $('#roomCode').value.trim();
		const roomName = $('#roomName').value.trim();
		const roomArea = $('#roomArea').value.trim();
		const roomCapacity = $('#roomCapacity').value.trim();
		const roomCurrent = $('#roomCurrent').value.trim();
		const roomStatus = $('#roomStatus').value;
		const statusText = {
			'status-free': 'Available',
			'status-full': 'Full',
			'status-pending': 'Nearly full',
			'status-draft': 'Maintenance'
		}[roomStatus];

		const row = document.createElement('tr');
		row.dataset.room = `${roomCode} ${roomName} ${roomArea}`;
		row.innerHTML = `
			<td>${roomCode}</td>
			<td>${roomName}</td>
			<td>${roomArea}</td>
			<td>${roomCapacity}</td>
			<td>${roomCurrent}</td>
			<td><span class="status ${roomStatus}">${statusText}</span></td>
			<td>
				<div class="row-actions">
					<button class="action-btn action-edit" type="button">Sửa</button>
					<button class="action-btn action-delete" type="button">Xóa</button>
				</div>
			</td>
		`;

		if (activeRoomRow) {
			activeRoomRow.replaceWith(row);
		} else {
			roomTableBody.prepend(row);
		}
		roomForm.reset();
		if (roomSearch) roomSearch.value = '';
		closeRoomModal();
		applyFilter();
		showToast(`Đã lưu phòng ${roomCode}.`);
	});
}

function initRegisterPage() {
	const selectedRoomInput = $('#selectedRoom');
	const registerForm = $('#registerForm');
	const successModal = $('#successModal');
	const successBackdrop = $('#successBackdrop');
	const successMessage = $('#successMessage');
	if (!selectedRoomInput || !registerForm) return;

	const closeSuccessModal = () => setModalState(successModal, successBackdrop, false);
	const openSuccessModal = (message) => {
		if (successMessage) successMessage.textContent = message;
		setModalState(successModal, successBackdrop, true);
	};

	$$('.choose-room-btn').forEach((button) => {
		button.addEventListener('click', () => {
			const roomCard = button.closest('.room-card');
			selectedRoomInput.value = roomCard?.dataset.room || button.dataset.roomCode || '';
			selectedRoomInput.focus();
			showToast(`Đã chọn ${selectedRoomInput.value}.`);
		});
	});

	registerForm.addEventListener('submit', (event) => {
		event.preventDefault();
		const studentName = $('#studentName').value.trim();
		const studentId = $('#studentId').value.trim();
		const roomName = selectedRoomInput.value.trim();

		if (!roomName) {
			showToast('Vui lòng chọn phòng trước khi đăng ký.', 'warning');
			return;
		}

		openSuccessModal(`Sinh viên ${studentName} (${studentId}) đã đăng ký ${roomName}.`);
		registerForm.reset();
		selectedRoomInput.value = roomName;
	});

	$('#closeSuccessBtn')?.addEventListener('click', closeSuccessModal);
	successBackdrop?.addEventListener('click', closeSuccessModal);
}

function initInvoicePage() {
	const invoiceSearch = $('#invoiceSearch');
	const invoiceStatusFilter = $('#invoiceStatusFilter');
	const invoiceTableBody = $('#invoiceTableBody');
	const invoiceEmptyState = $('#invoiceEmptyState');
	const invoiceModal = $('#invoiceModal');
	const invoiceBackdrop = $('#invoiceBackdrop');
	const invoiceForm = $('#invoiceForm');
	if (!invoiceTableBody || !invoiceForm) return;
	let activeInvoiceRow = null;

	const openInvoiceModal = (row = null) => {
		activeInvoiceRow = row;
		if (!row) invoiceForm.reset();
		setModalState(invoiceModal, invoiceBackdrop, true);
	};
	const closeInvoiceModal = () => {
		activeInvoiceRow = null;
		setModalState(invoiceModal, invoiceBackdrop, false);
	};
	const getStatusLabel = (status) => ({ paid: 'Paid', pending: 'Unpaid', overdue: 'Overdue' }[status] || 'Unpaid');

	const getRowStatus = (row) => {
		if (row.dataset.status) return row.dataset.status;
		const statusEl = row.querySelector('.status');
		if (statusEl?.classList.contains('status-overdue')) return 'overdue';
		if (statusEl?.classList.contains('status-pending')) return 'pending';
		return 'paid';
	};

	const applyInvoiceFilter = () => {
		const keyword = (invoiceSearch?.value || '').trim().toLowerCase();
		const status = invoiceStatusFilter?.value || 'all';
		let visibleCount = 0;

		$$('tr', invoiceTableBody).forEach((row) => {
			const rowStatus = getRowStatus(row);
			const rowSearch = (row.dataset.search || row.textContent).toLowerCase();
			const visible = rowSearch.includes(keyword) && (status === 'all' || rowStatus === status);
			row.hidden = !visible;
			if (visible) visibleCount += 1;
		});

		if (invoiceEmptyState) invoiceEmptyState.hidden = visibleCount !== 0;
	};

	$('#createInvoiceBtn')?.addEventListener('click', () => openInvoiceModal());
	$('#closeInvoiceModalBtn')?.addEventListener('click', closeInvoiceModal);
	$('#cancelInvoiceModalBtn')?.addEventListener('click', closeInvoiceModal);
	invoiceBackdrop?.addEventListener('click', closeInvoiceModal);
	invoiceSearch?.addEventListener('input', applyInvoiceFilter);
	invoiceStatusFilter?.addEventListener('change', applyInvoiceFilter);

	invoiceTableBody.addEventListener('click', (event) => {
		const target = event.target;
		if (!(target instanceof HTMLElement)) return;
		const row = target.closest('tr');
		if (!row) return;

		if (target.closest('.action-edit')) {
			const cells = $$('td', row);
			$('#invoiceCode').value = cells[0].textContent.trim();
			$('#invoiceStudent').value = cells[1].textContent.trim();
			$('#invoiceRoom').value = cells[2].textContent.trim();
			$('#invoiceAmount').value = cells[3].textContent.trim();
			$('#invoiceStatus').value = getRowStatus(row);
			openInvoiceModal(row);
		}

		if (target.closest('.action-delete')) {
			const code = row.querySelector('td')?.textContent.trim() || 'hóa đơn này';
			if (confirm(`Xóa ${code}?`)) {
				row.remove();
				applyInvoiceFilter();
				showToast(`Đã xóa ${code}.`, 'danger');
			}
		}
	});

	invoiceForm.addEventListener('submit', (event) => {
		event.preventDefault();

		const code = $('#invoiceCode').value.trim();
		const student = $('#invoiceStudent').value.trim();
		const room = $('#invoiceRoom').value.trim();
		const amount = $('#invoiceAmount').value.trim();
		const status = $('#invoiceStatus').value;

		const row = document.createElement('tr');
		row.dataset.search = `${code} ${student} ${room} ${status}`;
		row.dataset.status = status;
		row.innerHTML = `
			<td>${code}</td>
			<td>${student}</td>
			<td>${room}</td>
			<td>${amount}</td>
			<td><span class="status status-${status}">${getStatusLabel(status)}</span></td>
			<td>
				<div class="row-actions">
					<button class="action-btn action-edit" type="button">Sửa</button>
					<button class="action-btn action-delete" type="button">Xóa</button>
				</div>
			</td>
		`;

		if (activeInvoiceRow) {
			activeInvoiceRow.replaceWith(row);
		} else {
			invoiceTableBody.prepend(row);
		}
		invoiceForm.reset();
		closeInvoiceModal();
		applyInvoiceFilter();
		showToast(`Đã tạo hóa đơn ${code}.`);
	});
}

window.addEventListener('keydown', (event) => {
	if (event.key !== 'Escape') return;
	$$('.modal:not([hidden])').forEach((modal) => {
		const backdrop = modal.previousElementSibling?.classList.contains('modal-backdrop')
			? modal.previousElementSibling
			: null;
		setModalState(modal, backdrop, false);
	});
});

document.addEventListener('DOMContentLoaded', () => {
	bindSidebar();
	initLogin();
	initRoomPage();
	initRegisterPage();
	initInvoicePage();
});
