import React, { useState, useEffect } from "react";

export default function TestInterface() {
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [webcamEnabled, setWebcamEnabled] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 59,
    seconds: 59,
  });

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        if (seconds > 0) {
          seconds--;
        } else if (minutes > 0) {
          minutes--;
          seconds = 59;
        } else if (hours > 0) {
          hours--;
          minutes = 59;
          seconds = 59;
        }
        return { hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleSubmit = () => {
    alert(
      `Answer Submitted:\nSelected: ${selectedAnswer}\nWebcam: ${
        webcamEnabled ? "Enabled" : "Disabled"
      }`
    );
  };

  return (
    <div className="font-inter bg-white p-6 rounded-lg shadow w-full">
      {/* Header */}
      <h1 className="text-2xl font-semibold mb-6">Quiz: Javascript</h1>

      {/* Timer */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Hours", value: timeLeft.hours },
          { label: "Minutes", value: timeLeft.minutes },
          { label: "Seconds", value: timeLeft.seconds },
        ].map((unit, idx) => (
          <div
            key={idx}
            className="bg-gray-100 rounded-lg flex flex-col items-center p-4"
          >
            <span className="text-3xl font-bold">
              {String(unit.value).padStart(2, "0")}
            </span>
            <span className="text-sm text-gray-500">{unit.label}</span>
          </div>
        ))}
      </div>

      {/* Question */}
      <div className="mb-6">
        <h2 className="font-semibold mb-2">Question 1 of 10</h2>
        <p className="mb-4">
          Which scientist is credited with the theory of relativity?
        </p>

        {/* Options */}
        {[
          "Isaac Newton",
          "Albert Einstein",
          "Galileo Galilei",
          "Nikola Tesla",
        ].map((option, idx) => (
          <label
            key={idx}
            className={`block border rounded-lg p-3 mb-3 cursor-pointer transition ${
              selectedAnswer === option
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300 hover:border-blue-300"
            }`}
          >
            <input
              type="radio"
              name="answer"
              value={option}
              checked={selectedAnswer === option}
              onChange={() => setSelectedAnswer(option)}
              className="mr-2"
            />
            {option}
          </label>
        ))}
      </div>

      {/* Webcam Monitoring */}
      <div className="mb-6">
        <h3 className="font-semibold mb-1">Webcam Monitoring (Optional)</h3>
        <p className="text-sm text-gray-600 mb-3">
          Enable webcam monitoring for unsupervised testing. Your video will be
          recorded and analyzed for suspicious behavior.
        </p>

        <div className="flex items-center">
          <label className="mr-3">Enable Webcam Monitoring</label>
          <button
            onClick={() => setWebcamEnabled(!webcamEnabled)}
            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
              webcamEnabled ? "bg-blue-600" : "bg-gray-300"
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                webcamEnabled ? "translate-x-6" : ""
              }`}
            ></div>
          </button>
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <button
          onClick={handleSubmit}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Submit Answer
        </button>
      </div>
    </div>
  );
}