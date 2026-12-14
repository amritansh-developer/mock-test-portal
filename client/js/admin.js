// client/js/admin.js

// Check if user is logged in and is an admin
if (localStorage.getItem('student')) {
    const user = JSON.parse(localStorage.getItem('student'));
    if (user.role !== 'admin') {
        window.location.href = 'index.html'; // Redirect non-admins
    }
} else {
    window.location.href = 'login.html'; // Redirect if not logged in
}

async function loadAdminData() {
    try {
        // Load Students
        const students = await fetchAPI('/admin/students');
        const sList = document.getElementById('studentList');
        sList.innerHTML = ''; // Clear existing
        students.forEach(s => {
            sList.innerHTML += `<li>${s.name} (${s.rollNumber})</li>`;
        });

        // Load Attempts
        const attempts = await fetchAPI('/admin/attempts');
        const aList = document.getElementById('attemptList');
        aList.innerHTML = ''; // Clear existing
        
        if (attempts.length === 0) {
            aList.innerHTML = '<li>No attempts found yet.</li>';
            return;
        }

        attempts.forEach(a => {
            const date = new Date(a.submittedAt).toLocaleDateString();
            // Note: We use a template literal inside innerHTML, so we pass the ID and name as strings
            aList.innerHTML += `
                <li onclick="openGrading('${a._id}', '${a.student.name}', '${a.subject}')">
                    <b>${a.student.name}</b> - ${a.subject} <br>
                    <small>${date} | Score: ${a.score.total}/70 | Status: ${a.status}</small>
                </li>
            `;
        });
    } catch (error) {
        console.error("Error loading admin data:", error);
        alert("Failed to load admin data. Are you logged in as admin?");
    }
}

window.openGrading = async function(attemptId, studentName, subject) {
    document.getElementById('gradingBox').style.display = 'block';
    document.getElementById('gradeStudentName').innerText = studentName;
    
    const content = document.getElementById('gradingContent');
    content.innerHTML = '<p>Loading attempt details...</p>';

    try {
        const attempt = await fetchAPI(`/attempts/${attemptId}`);
        
        // Filter A & B questions
        const secAQs = attempt.questions.filter(q => q.section === 'A');
        const secBQs = attempt.questions.filter(q => q.section === 'B');
        
        let html = `<p style="color: green; font-size: 1.1rem;"><b>Section C (MCQ) Auto-Score:</b> ${attempt.score.sectionC} / 40</p>`;
        
        html += `<h4>Section A Answers (Max 15)</h4>`;
        secAQs.forEach((q, index) => {
           const ans = attempt.answers.sectionA.find(a => a.questionId.toString() === (q.questionId || q._id).toString());
            html += `
                <div style="background: #fff; padding: 10px; margin-bottom: 10px; border-left: 3px solid #3498db;">
                    <p><b>Q${index + 1}:</b> ${q.questionText}</p>
                    <p><b>Student Answer:</b> ${ans && ans.answerText ? ans.answerText : '<i>Blank</i>'}</p>
                </div>
            `;
        });

        html += `<h4>Section B Answers (Max 15)</h4>`;
        secBQs.forEach((q, index) => {
            const ans = attempt.answers.sectionB.find(a => a.questionId.toString() === (q.questionId || q._id).toString());
            html += `
                <div style="background: #fff; padding: 10px; margin-bottom: 10px; border-left: 3px solid #9b59b6;">
                    <p><b>Q${index + 1}:</b> ${q.questionText}</p>
                    <p><b>Student Answer:</b> ${ans && ans.answerText ? ans.answerText : '<i>Blank</i>'}</p>
                </div>
            `;  
        });

        html += `
            <div class="grade-form" style="display:block; margin-top: 1rem; border-top: 2px solid #2c3e50; padding-top: 1rem;">
                <h4>Enter Marks Manually:</h4>
                <label>Section A Score (out of 15): </label>
                <input type="number" id="scoreA" max="15" min="0" step="0.5" style="width: 80px; padding: 5px; margin-bottom: 10px;"><br>
                
                <label>Section B Score (out of 15): </label>
                <input type="number" id="scoreB" max="15" min="0" step="0.5" style="width: 80px; padding: 5px; margin-bottom: 10px;"><br>
                
                <button class="btn" style="width: auto; padding: 10px 20px;" onclick="submitGrade('${attemptId}')">Save Grade</button>
            </div>
        `;
        
        content.innerHTML = html;

        // Pre-fill scores if they were already graded
        if(attempt.status === 'graded') {
            document.getElementById('scoreA').value = attempt.score.sectionA;
            document.getElementById('scoreB').value = attempt.score.sectionB;
        }

    } catch (error) {
        content.innerHTML = `<p style="color:red;">Error loading attempt: ${error.message}</p>`;
    }
};

window.submitGrade = async function(attemptId) {
    const secA = parseFloat(document.getElementById('scoreA').value) || 0;
    const secB = parseFloat(document.getElementById('scoreB').value) || 0;

    if (secA > 15 || secB > 15) {
        alert("Scores cannot exceed 15!");
        return;
    }
    if (secA < 0 || secB < 0) {
        alert("Scores cannot be negative!");
        return;
    }

    try {
        await fetchAPI(`/admin/attempts/${attemptId}/grade`, {
            method: 'PUT',
            body: JSON.stringify({ sectionAScore: secA, sectionBScore: secB })
        });
        alert("Grading saved successfully!");
        window.location.reload(); // Reload to update the list
    } catch (error) {
        alert("Error saving grade: " + error.message);
    }
};

// Start loading data when page loads
loadAdminData();