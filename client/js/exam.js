// Ensure user is logged in
const token = localStorage.getItem('token');
if (!token) window.location.href = 'login.html';

const subject = localStorage.getItem('currentSubject');
if (!subject) window.location.href = 'index.html';

let currentPaper = null;
let timeLeft = 120 * 60; // 120 minutes in seconds
let timerInterval;

// Initialize Exam
async function loadExam() {
    try {
        // Fetch randomized paper from backend
        currentPaper = await fetchAPI(`/questions/${subject}`);
        
        // Format subject name for title
        const formattedSubject = subject.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        document.getElementById('examSubjectTitle').innerText = `${formattedSubject} - Mock Test`;

        renderSections();
        startTimer();
    } catch (error) {
        alert("Error loading exam: " + error.message);
    }
}

function renderSections() {
    // --- Section A ---
    const secAContainer = document.getElementById('sectionAContainer');
    currentPaper.sectionA.forEach((q, index) => {
        secAContainer.innerHTML += `
            <div class="question-box">
                <p>Q${index + 1}. ${q.questionText}</p>
                <textarea id="secA_${q._id}" placeholder="Type your answer here..."></textarea>
            </div>
        `;
    });

    // --- Section B ---
    const secBContainer = document.getElementById('sectionBContainer');
    currentPaper.sectionB.forEach((q, index) => {
        secBContainer.innerHTML += `
            <div class="question-box">
                <p>Q${index + 1}. ${q.questionText}</p>
                <textarea id="secB_${q._id}" placeholder="Type your answer here..."></textarea>
            </div>
        `;
    });

    // --- Section C ---
    const secCContainer = document.getElementById('sectionCContainer');
    currentPaper.sectionC.forEach((q, index) => {
        let optionsHtml = '';
        q.options.forEach((opt, optIdx) => {
            optionsHtml += `
                <label>
                    <input type="radio" name="secC_${q._id}" value="${optIdx}">
                    ${opt}
                </label>
            `;
        });

        secCContainer.innerHTML += `
            <div class="question-box">
                <p>Q${index + 1}. ${q.questionText}</p>
                <div class="mcq-options">${optionsHtml}</div>
            </div>
        `;
    });
}

function startTimer() {
    const display = document.getElementById('timerDisplay');
    
    timerInterval = setInterval(() => {
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            alert("Time is up! Submitting your exam...");
            submitExam(true); // Force submit
            return;
        }

        const hours = Math.floor(timeLeft / 3600);
        const minutes = Math.floor((timeLeft % 3600) / 60);
        const seconds = timeLeft % 60;

        display.innerText = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        timeLeft--;
        
        // Turn red if less than 10 mins
        if (timeLeft < 600) display.style.color = '#e74c3c';
        else display.style.color = '#f39c12';
    }, 1000);
}

async function submitExam(isAutoSubmit = false) {
    if (!isAutoSubmit && !confirm("Are you sure you want to submit the exam?")) return;

    const answers = {
        sectionA: [],
        sectionB: [],
        sectionC: []
    };

    // Collect Section A Answers
    currentPaper.sectionA.forEach(q => {
        const text = document.getElementById(`secA_${q._id}`).value;
        answers.sectionA.push({ questionId: q._id, answerText: text });
    });

    // Collect Section B Answers
    currentPaper.sectionB.forEach(q => {
        const text = document.getElementById(`secB_${q._id}`).value;
        answers.sectionB.push({ questionId: q._id, answerText: text });
    });

    // Collect Section C Answers
    currentPaper.sectionC.forEach(q => {
        const selected = document.querySelector(`input[name="secC_${q._id}"]:checked`);
        answers.sectionC.push({ 
            questionId: q._id, 
            selectedOptionIndex: selected ? parseInt(selected.value) : -1 
        });
    });

    // Calculate time taken
    const totalSeconds = 7200 - timeLeft;
    const tHours = Math.floor(totalSeconds / 3600);
    const tMins = Math.floor((totalSeconds % 3600) / 60);
    const timeTakenStr = `${tHours}h ${tMins}m`;

    try {
        const response = await fetchAPI('/attempts', {
            method: 'POST',
            body: JSON.stringify({
                subject,
                questions: currentPaper,
                answers,
                timeTaken: timeTakenStr
            })
        });

        // UPDATED: Redirect to the result page using the new attempt ID
        window.location.href = `result.html?id=${response.attemptId}`;
    } catch (error) {
        alert("Submission failed: " + error.message);
    }
}

// Event Listeners
document.getElementById('submitBtn').addEventListener('click', () => submitExam(false));

// Boot up
loadExam();