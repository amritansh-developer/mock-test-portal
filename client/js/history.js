// client/js/history.js

// Ensure user is logged in
const token = localStorage.getItem('token');
if (!token) window.location.href = 'login.html';

async function loadHistory() {
    try {
        const attempts = await fetchAPI('/attempts/me');
        const tbody = document.getElementById('historyBody');
        
        if (attempts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No attempts yet. Go take a test!</td></tr>';
            return;
        }

        attempts.forEach(attempt => {
            const date = new Date(attempt.submittedAt).toLocaleDateString();
            const subjectName = attempt.subject.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            
            tbody.innerHTML += `
                <tr>
                    <td>${subjectName}</td>
                    <td>${date}</td>
                    <td><b>${attempt.score.total} / 70</b></td>
                    <td style="color: ${attempt.status === 'graded' ? 'green' : 'orange'}; font-weight: bold;">
                        ${attempt.status.toUpperCase()}
                    </td>
                    <td>
                        <a href="result.html?id=${attempt._id}" style="color: #3498db; text-decoration: none; font-weight: bold;">View Details</a>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error(error);
        document.getElementById('historyBody').innerHTML = '<tr><td colspan="5" style="color:red; text-align:center;">Error loading history.</td></tr>';
    }
}

document.addEventListener('DOMContentLoaded', loadHistory);