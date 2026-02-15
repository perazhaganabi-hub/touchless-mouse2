const video = document.getElementById("video");
const cursor = document.getElementById("cursor");
const button = document.getElementById("demoBtn");
const scrollArea = document.querySelector(".scroll-area");

let smoothX = window.innerWidth / 2;
let smoothY = window.innerHeight / 2;
let lastY = 0;
let clickCooldown = false;

// 🎥 Camera Start
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
  })
  .catch(err => {
    alert("Camera access denied!");
  });

// ✋ MediaPipe Setup
const hands = new Hands({
  locateFile: (file) =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.6,
  minTrackingConfidence: 0.6
});

// 🔥 Main Detection Logic
hands.onResults(results => {

  if (results.multiHandLandmarks.length > 0) {

    const landmarks = results.multiHandLandmarks[0];

    const indexTip = landmarks[8];   // Index finger tip
    const thumbTip = landmarks[4];   // Thumb tip
    const middleTip = landmarks[12]; // Middle finger tip

    // 🎯 Smooth Cursor Movement
    const targetX = window.innerWidth * (1 - indexTip.x);
    const targetY = window.innerHeight * indexTip.y;

    smoothX += (targetX - smoothX) * 0.2;
    smoothY += (targetY - smoothY) * 0.2;

    cursor.style.left = `${smoothX}px`;
    cursor.style.top = `${smoothY}px`;

    // 🤏 Pinch Click Detection
    const clickDistance = Math.hypot(
      thumbTip.x - indexTip.x,
      thumbTip.y - indexTip.y
    );

    if (clickDistance < 0.04 && !clickCooldown) {

      cursor.style.background = "green";

      // Check if cursor over button
      const rect = button.getBoundingClientRect();

      if (
        smoothX > rect.left &&
        smoothX < rect.right &&
        smoothY > rect.top &&
        smoothY < rect.bottom
      ) {
        button.click();
      }

      clickCooldown = true;

      setTimeout(() => {
        clickCooldown = false;
      }, 800);

    } else {
      cursor.style.background = "red";
    }

    // ✌️ Two Finger Scroll
    const fingerGap = Math.abs(indexTip.y - middleTip.y);

    if (fingerGap < 0.03) {
      const scrollAmount = (indexTip.y - lastY) * 100;
      scrollArea.scrollTop += scrollAmount;
    }

    lastY = indexTip.y;

  }
});

// 🎥 Camera Utils
const camera = new Camera(video, {
  onFrame: async () => {
    await hands.send({ image: video });
  },
  width: 640,
  height: 480
});

camera.start();

// 🔥 Real Button Action
button.addEventListener("click", () => {
  alert("Button Clicked Successfully 🔥");
});
