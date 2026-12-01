document.addEventListener('DOMContentLoaded', () => {
  loadDepartments();

  const departmentSelect = document.getElementById('departmentId');
  departmentSelect.addEventListener('change', (e) => {
    loadDesignations(e.target.value);
  });
});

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
