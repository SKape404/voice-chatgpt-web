let recognition;
let finalTranscript = "";

const questionBox = document.getElementById("questionBox");
const answerBox = document.getElementById("answerBox");

if ('webkitSpeechRecognition' in window) {
    recognition = new webkitSpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = function(event) {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interim += transcript;
            }
        }
        questionBox.textContent = finalTranscript + interim;
    };
}

document.getElementById("startBtn").onclick = () => {
    finalTranscript = "";
    recognition.start();
};

document.getElementById("stopBtn").onclick = () => {
    recognition.stop();
    sendToChatGPT(finalTranscript);
};

async function sendToChatGPT(question) {

    // Safety check
    // Fallback: use visible text if finalTranscript is empty
if (!question || question.trim() === "") {
    question = questionBox.textContent.trim();
}

if (!question) {
    answerBox.textContent = "No question captured.";
    return;
}


    answerBox.textContent = "Thinking...";

    try {
        const response = await fetch(
            "https://voice-chatgpt-backend.prabhavsingh404.workers.dev",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ question })
            }
        );

        if (!response.ok) {
            throw new Error("Server error");
        }

        const data = await response.json();

        // EXACT ChatGPT text (code + formatting preserved)
        answerBox.textContent = data.choices[0].message.content;

    } catch (error) {
    console.error("FULL ERROR:", error);
    answerBox.textContent = "ERROR: " + error.message;
}

}
