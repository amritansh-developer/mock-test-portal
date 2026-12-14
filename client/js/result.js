// client/js/result.js

// Ensure user is logged in
const token = localStorage.getItem('token');
if (!token) window.location.href = 'login.html';

const urlParams = new URLSearchParams(window.location.search);
const attemptId = urlParams.get('id');

async function loadResult() {
    if (!attemptId) {
        alert("No result ID found.");
        window.location.href = 'history.html';
        return;
    }

    try {
        const attempt = await fetchAPI(`/attempts/${attemptId}`);
        
        // Format Subject Name
        const formattedSubject = attempt.subject.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        document.getElementById('resultSubjectName').innerText = formattedSubject;

        // Update Scores
        document.getElementById('scoreA').innerText = attempt.score.sectionA;
        document.getElementById('scoreB').innerText = attempt.score.sectionB;
        document.getElementById('scoreC').innerText = attempt.score.sectionC;
        document.getElementById('scoreTotal').innerText = `${attempt.score.total} / 70`;

        // Status Message
        const statusDiv = document.getElementById('statusMessage');
        if (attempt.status === 'pending') {
            statusDiv.innerHTML = "<span style='color: orange;'>Note: Sections A and B are pending manual grading by the Admin. This score is not final.</span>";
        } else {
            statusDiv.innerHTML = "<span style='color: green;'>Exam fully graded!</span>";
        }

    } catch (error) {
        console.error(error);
        document.getElementById('resultSubjectName').innerText = "Error loading result.";
    }
}

document.addEventListener('DOMContentLoaded', loadResult);