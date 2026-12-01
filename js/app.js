let allEmployees = [];
let employeeModal;

document.addEventListener('DOMContentLoaded', () => {
  employeeModal = new bootstrap.Modal(document.getElementById('employeeModal'));

  loadDepartments();
  loadEmployees();

  const departmentSelect = document.getElementById('departmentId');
  departmentSelect.addEventListener('change', (e) => {
    loadDesignations(e.target.value);
  });

  document.getElementById('btnAddNew').addEventListener('click', resetForm);
  document.getElementById('employeeForm').addEventListener('submit', handleFormSubmit);

  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    const filtered = allEmployees.filter((emp) => {
      const name = (emp.fullName || '').toLowerCase();
      const email = (emp.email || '').toLowerCase();
      return name.includes(query) || email.includes(query);
    });
    renderEmployeeTable(filtered);
  });
});

// Reset modal form for adding a new employee
function resetForm() {
  document.getElementById('employeeForm').reset();
  document.getElementById('employeeId').value = '';
  document.getElementById('employeeModalLabel').textContent = 'Add New Employee';
  document.getElementById('btnSaveEmployee').textContent = 'Save Employee';
  const desigSelect = document.getElementById('designationId');
  desigSelect.innerHTML = '<option value="">Select department first</option>';
  desigSelect.disabled = true;
}

// Handle Create or Update form submission
async function handleFormSubmit(e) {
  e.preventDefault();

  const employeeId = document.getElementById('employeeId').value;
  const payload = {
    fullName: document.getElementById('fullName').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim() || null,
    gender: document.getElementById('gender').value || null,
    dateOfJoining: document.getElementById('dateOfJoining').value || null,
    departmentId: document.getElementById('departmentId').value
      ? Number(document.getElementById('departmentId').value)
      : null,
    designationId: document.getElementById('designationId').value
      ? Number(document.getElementById('designationId').value)
      : null,
    employeeType: document.getElementById('employeeType').value || null,
    salary: document.getElementById('salary').value
      ? Number(document.getElementById('salary').value)
      : null
  };

  try {
    if (employeeId) {
      await apiPut(`/EmployeeApp/UpdateEmployee?id=${employeeId}`, payload);
      showAlert('success', 'Employee updated successfully.');
    } else {
      await apiPost('/EmployeeApp/CreateEmployee', payload);
      showAlert('success', 'Employee created successfully.');
    }

    employeeModal.hide();
    loadEmployees();
  } catch (err) {
    console.error('Error saving employee:', err);
    showAlert('danger', 'Failed to save employee. Please check the form fields and try again.');
  }
}

// Load a single employee by ID and open modal for editing
async function editEmployee(id) {
  try {
    const res = await apiGet(`/EmployeeApp/${id}`);
    const emp = res.data || res;

    document.getElementById('employeeId').value = emp.employeeId ?? emp.id ?? id;
    document.getElementById('fullName').value = emp.fullName || '';
    document.getElementById('email').value = emp.email || '';
    document.getElementById('phone').value = emp.phone || '';
    document.getElementById('gender').value = emp.gender || '';
    document.getElementById('dateOfJoining').value = emp.dateOfJoining
      ? emp.dateOfJoining.split('T')[0]
      : '';
    document.getElementById('employeeType').value = emp.employeeType || '';
    document.getElementById('salary').value = emp.salary ?? '';

    const deptId = emp.departmentId ?? '';
    document.getElementById('departmentId').value = deptId;
    await loadDesignations(deptId, emp.designationId);

    document.getElementById('employeeModalLabel').textContent = 'Edit Employee';
    document.getElementById('btnSaveEmployee').textContent = 'Update Employee';
    employeeModal.show();
  } catch (err) {
    console.error('Failed to load employee details:', err);
    showAlert('danger', 'Could not load employee details.');
  }
}

// Delete an employee by ID
async function deleteEmployee(id, name) {
  if (!confirm(`Are you sure you want to delete "${name || 'this employee'}"?`)) {
    return;
  }

  try {
    await apiDelete(`/EmployeeApp/DeleteEmployee?id=${id}`);
    showAlert('success', 'Employee deleted successfully.');
    loadEmployees();
  } catch (err) {
    console.error('Failed to delete employee:', err);
    showAlert('danger', 'Could not delete employee.');
  }
}

// Fetch all employees from API
async function loadEmployees() {
  const tbody = document.getElementById('employeeTableBody');
  try {
    const res = await apiGet('/EmployeeApp/GetEmployees');
    allEmployees = Array.isArray(res) ? res : (res.data || []);
    renderEmployeeTable(allEmployees);
  } catch (err) {
    console.error('Failed to load employees:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-danger py-4">
          Failed to load employees. Check API_BASE in js/api.js.
        </td>
      </tr>
    `;
  }
}

// Render employee rows in the table
function renderEmployeeTable(employees) {
  const tbody = document.getElementById('employeeTableBody');
  const countBadge = document.getElementById('employeeCount');
  countBadge.textContent = employees.length;

  if (employees.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-muted py-4">No employees found.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = employees.map((emp) => {
    const id = emp.employeeId ?? emp.id;
    const joined = emp.dateOfJoining ? emp.dateOfJoining.split('T')[0] : '-';
    const salary = emp.salary != null ? Number(emp.salary).toLocaleString() : '-';
    const typeBadge = emp.employeeType
      ? `<span class="badge bg-light text-dark border">${emp.employeeType}</span>`
      : '-';

    return `
      <tr>
        <td class="ps-3 fw-medium">${emp.fullName || '-'}</td>
        <td>${emp.email || '-'}</td>
        <td>${emp.phone || '-'}</td>
        <td>${typeBadge}</td>
        <td>${salary}</td>
        <td>${joined}</td>
        <td class="text-end pe-3">
          <button class="btn btn-outline-secondary btn-action me-1" onclick="editEmployee(${id})" title="Edit">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-outline-danger btn-action" onclick="deleteEmployee(${id}, '${(emp.fullName || '').replace(/'/g, "\\'")}')" title="Delete">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

// Load all departments into the dropdown
async function loadDepartments() {
  const deptSelect = document.getElementById('departmentId');
  try {
    const res = await apiGet('/EmployeeApp/GetDepartments');
    const departments = Array.isArray(res) ? res : (res.data || []);

    deptSelect.innerHTML = '<option value="">Select department</option>';
    departments.forEach((dept) => {
      const id = dept.departmentId ?? dept.deptId ?? dept.id;
      const name = dept.departmentName ?? dept.deptName ?? dept.name;
      const option = document.createElement('option');
      option.value = id;
      option.textContent = name;
      deptSelect.appendChild(option);
    });
  } catch (err) {
    console.error('Failed to load departments:', err);
    showAlert('danger', 'Could not load departments. Please check your API connection.');
  }
}

// Load designations for the selected department
async function loadDesignations(deptId, selectedDesignationId = null) {
  const desigSelect = document.getElementById('designationId');

  if (!deptId) {
    desigSelect.innerHTML = '<option value="">Select department first</option>';
    desigSelect.disabled = true;
    return;
  }

  try {
    desigSelect.disabled = true;
    desigSelect.innerHTML = '<option value="">Loading...</option>';

    const res = await apiGet(`/EmployeeApp/GetDesignationsByDeptId?deptId=${deptId}`);
    const designations = Array.isArray(res) ? res : (res.data || []);

    desigSelect.innerHTML = '<option value="">Select designation</option>';
    designations.forEach((desig) => {
      const id = desig.designationId ?? desig.id;
      const name = desig.designationName ?? desig.name;
      const option = document.createElement('option');
      option.value = id;
      option.textContent = name;
      if (selectedDesignationId && String(id) === String(selectedDesignationId)) {
        option.selected = true;
      }
      desigSelect.appendChild(option);
    });
    desigSelect.disabled = false;
  } catch (err) {
    console.error('Failed to load designations:', err);
    desigSelect.innerHTML = '<option value="">Failed to load designations</option>';
  }
}
