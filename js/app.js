let allEmployees = [];

document.addEventListener('DOMContentLoaded', () => {
  loadDepartments();
  loadEmployees();

  const departmentSelect = document.getElementById('departmentId');
  departmentSelect.addEventListener('change', (e) => {
    loadDesignations(e.target.value);
  });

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
