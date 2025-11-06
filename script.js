const API_URL = "https://opentdb.com/api.php?amount=20&category=23&difficulty=easy&type=multiple";


const loader = document.getElementById("loader");
const questionContainer = document.getElementById("question-container");
const questionElement = document.getElementById("question");
const answerButtons = document.getElementById("answer-buttons");
const nextButton = document.getElementById("next-btn");
const resultElement = document.getElementById("result");

let questions = [];
let currentQuestionIndex = 0;
let score = 0;

// 🧠 جلب الأسئلة من API
async function fetchQuestions() {
  loader.classList.remove("hide");
  questionContainer.classList.add("hide");

  const res = await fetch(API_URL);
  const data = await res.json();

  questions = data.results.map(q => {
    const answers = [...q.incorrect_answers];
    const randomIndex = Math.floor(Math.random() * 4);
    answers.splice(randomIndex, 0, q.correct_answer);

    return {
      question: decodeHTML(q.question),
      answers: answers.map(a => ({
        text: decodeHTML(a),
        correct: a === q.correct_answer
      }))
    };
  });

  loader.classList.add("hide");
  questionContainer.classList.remove("hide");
  startQuiz();
}

// 🔠 تحويل الرموز الخاصة إلى نص عادي
function decodeHTML(str) {
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
}

// ▶️ بدء اللعبة
function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  nextButton.innerText = "Next";
  resultElement.innerHTML = "";
  showQuestion();
}

// 📜 عرض السؤال
function showQuestion() {
  resetState();
  const currentQuestion = questions[currentQuestionIndex];
  questionElement.innerText = currentQuestion.question;

  currentQuestion.answers.forEach(answer => {
    const button = document.createElement("button");
    button.innerText = answer.text;
    if (answer.correct) button.dataset.correct = "true";
    button.addEventListener("click", selectAnswer);
    answerButtons.appendChild(button);
  });
}

// ♻️ إعادة الحالة
function resetState() {
  nextButton.style.display = "none";
  while (answerButtons.firstChild) {
    answerButtons.removeChild(answerButtons.firstChild);
  }
}

// ✅ عند اختيار إجابة
function selectAnswer(e) {
  const selectedBtn = e.target;
  const isCorrect = selectedBtn.dataset.correct === "true";
  if (isCorrect) score++;

  Array.from(answerButtons.children).forEach(button => {
    button.disabled = true;
    if (button.dataset.correct === "true") {
      button.style.backgroundColor = "#90EE90";
    } else {
      button.style.backgroundColor = "#FFB6C1";
    }
  });

  nextButton.style.display = "block";
}

// ⏭️ الانتقال للسؤال التالي
nextButton.addEventListener("click", () => {
  currentQuestionIndex++;
  if (currentQuestionIndex < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
});

// 🏁 النتيجة النهائية
function showResult() {
  resetState();
  questionElement.innerText = "🎉 You finished the quiz!";
  resultElement.innerHTML = `✅ Your score: ${score} / ${questions.length}`;
  nextButton.innerText = "Play Again";
  nextButton.style.display = "block";
  nextButton.onclick = fetchQuestions;
}

// 🚀 أول تشغيل
fetchQuestions();
