// client/js/auth.js

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Handle Login Form ---
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', async () => {
            const rollNumber = document.getElementById('rollNumber').value;
            const password = document.getElementById('password').value;

            if (!rollNumber || !password) {
                return alert('Please enter both roll number and password.');
            }

            try {
                const data = await fetchAPI('/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ rollNumber, password })
                });

                // Save token and user data
                localStorage.setItem('token', data.token);
                localStorage.setItem('student', JSON.stringify(data.student));
                
                // Redirect based on role
                if (data.student.role === 'admin') {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'index.html';
                }
            } catch (error) {
                alert(error.message);
            }
        });
    }

    // --- Handle Register Form ---
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) {
        registerBtn.addEventListener('click', async () => {
            const name = document.getElementById('name').value;
            const rollNumber = document.getElementById('rollNumber').value;
            const password = document.getElementById('password').value;

            if (!name || !rollNumber || !password) {
                return alert('Please fill out all fields.');
            }

            try {
                const data = await fetchAPI('/auth/register', {
                    method: 'POST',
                    body: JSON.stringify({ name, rollNumber, password })
                });

                localStorage.setItem('token', data.token);
                localStorage.setItem('student', JSON.stringify(data.student));
                window.location.href = 'index.html';
            } catch (error) {
                alert(error.message);
            }
        });
    }
});