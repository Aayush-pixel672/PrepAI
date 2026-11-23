require("dotenv").config();

const https = require("https");

const apiKey = process.env.GOOGLE_GENAI_API_KEY;

const data = JSON.stringify({
    contents: [
        {
            parts: [
                {
                    text: "Say hello in one sentence."
                }
            ]
        }
    ]
});

const options = {
    hostname: "generativelanguage.googleapis.com",
    path: `/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(data)
    }
};

console.log("Sending direct Gemini request...");

const req = https.request(options, (res) => {
    let body = "";

    res.on("data", chunk => {
        body += chunk;
    });

    res.on("end", () => {
        console.log("Status:", res.statusCode);
        console.log("Response:", body);
    });
});

req.on("error", (error) => {
    console.log("Request error:", error);
});

req.setTimeout(15000, () => {
    console.log("Request timed out");
    req.destroy();
});

req.write(data);
req.end();