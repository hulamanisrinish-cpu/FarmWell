// ---------------- Sample backend data simulation ----------------
const soilMoisture = 72;
const irrigationOn = true;
const visitingAvg = 4;
const microActions = [
  { time: '07:30', desc: 'Irrigation started with drip system' },
  { time: '09:15', desc: 'Organic pest control applied' },
  { time: '14:00', desc: 'Soil health check completed' },
];

// Reports
const localizedReport = {
  "en-US": "Today's plant growth is healthy with stable leaf development and good stem strength.",
  "kn-IN": "ಇಂದಿನ ಪಿಕಗಳ ಬೆಳವಣಿಗೆ ಆರೋಗ್ಯಕರವಾಗಿದೆ ಮತ್ತು ಎಲುಬು ದಟ್ಟ ಆಗಿದೆ.",
  "te-IN": "ఈ రోజు మొక్కల వృద్ధి ఆరోగ్యంగా ఉంది మరియు దండు బలంగా ఉంది.",
  "mr-IN": "आजची पिकांची वाढ निरोगी आहे आणि खोड मजबूत आहे."
};

const pestReport = {
  "en-US": "No harmful side effects detected from pesticide usage today.",
  "kn-IN": "ಇಂದು ಪೆಸ್ಟಿಸೈಡ್ ಬಳಕೆಯಿಂದ ಯಾವುದೇ ಹಾನಿಕಾರಕ ಪರಿಣಾಮಗಳು ಕಾಣಿಸಿಲ್ಲ.",
  "te-IN": "ఈ రోజు పురుగుమందుల వాడకంలో హానికర ప్రభావాలేమీ కనిపించలేదు.",
  "mr-IN": "आज कीटनाशक उपयोगामुळे कोणतेही हानिकारक दुष्परिणाम दिसले नाहीत."
};

// -------------- LOGIN LOGIC ----------------
document.getElementById("loginBtn").onclick = () => {
  const name = document.getElementById("loginName").value.trim();
  const pass = document.getElementById("loginPass").value.trim();

  if (!name || !pass) {
    alert("Please enter Username and Password.");
    return;
  }

  document.getElementById("loginPage").style.display = "none";
  document.getElementById("dashboardPage").style.display = "block";
  document.getElementById("userDisplay").innerText = name;

  loadDashboard();
};

// -------------- DASHBOARD DATA ----------------
function loadDashboard() {
  document.getElementById("soilMoistureValue").innerText = soilMoisture;
  document.getElementById("irrigationStatus").innerText = irrigationOn ? "Active" : "Inactive";
  document.getElementById("visitingAvg").innerText = visitingAvg;

  const ul = document.getElementById("actionsList");
  microActions.forEach(a => {
    const li = document.createElement("li");
    li.textContent = `${a.time} - ${a.desc}`;
    ul.appendChild(li);
  });

  const lang = document.getElementById("globalLang").value;
  document.getElementById("growthReportText").innerText = localizedReport[lang];
  document.getElementById("pestReportText").innerText = pestReport[lang];
}

// -------------- VOICE ----------------
function selectVoice(lang) {
  const voices = window.speechSynthesis.getVoices();
  let match = voices.find(v => v.lang.startsWith(lang));
  return match || voices[0];
}

function speakText(text) {
  const lang = document.getElementById("globalLang").value;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.voice = selectVoice(lang);
  speechSynthesis.speak(utter);
}

document.getElementById("generateGrowthBtn").onclick = () => {
  const lang = document.getElementById("globalLang").value;
  speakText(localizedReport[lang]);
};

document.getElementById("generatePestBtn").onclick = () => {
  const lang = document.getElementById("globalLang").value;
  speakText(pestReport[lang]);
};

speechSynthesis.onvoiceschanged = () => {};