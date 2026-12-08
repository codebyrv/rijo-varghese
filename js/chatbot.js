const portfolioFacts = {
    profile: {
        text: "Rijo Varghese is a Python and Django developer, MCA student, and freelancer based in Bengaluru, India. He builds practical web applications and backend systems, is open to Python, Django, and backend development opportunities, and enjoys playing guitar and continuous learning."
    },
    skills: {
        text: "Rijo's portfolio lists Python, Django, REST APIs, PHP, Laravel, SQL, MySQL, PostgreSQL, SQLite, HTML, CSS, JavaScript, Bootstrap, Git, and GitHub."
    },
    education: {
        text: "Rijo is pursuing an MCA. He completed a BCA from 2020 to 2023."
    },
    experience: {
        text: "Rijo worked as a Python Developer/Web Developer at Matrix World Wide Express in Bangalore from 2024 to 2025, building logistics and tracking applications, database-driven features, and internal workflows. In 2024, he was a Python Developer Intern at Luminar Technolab in Kozhikode, focusing on Python, Django, database integration, and application development."
    },
    liveProjects: {
        text: "Rijo's portfolio features three live projects:",
        links: [
            { label: "Logistics Tracking System", href: "https://matrixwweindia.com/" },
            { label: "Commercial Logistics System", href: "https://matrixwwe.com/" },
            { label: "E-Commerce Website", href: "https://jdsenterprisesbangalore.com/" }
        ]
    },
    academicProjects: {
        text: "Rijo's academic projects include Plant Disease Detection, CyberScan, Hospital Management, and Onscreen Monitoring. Ask about any project for its description, technologies, and repository link.",
        links: [
            { label: "Plant Disease Detection", href: "https://github.com/codebyrv/plant_disease_detection" },
            { label: "CyberScan", href: "https://github.com/codebyrv/cyberscan" },
            { label: "Hospital Management", href: "https://github.com/codebyrv/hospital_appoiment" },
            { label: "Onscreen Monitoring", href: "https://github.com/codebyrv/Onscreen_monitering" }
        ]
    },
    projects: {
        text: "Rijo's selected work includes three live projects—Logistics Tracking System, Commercial Logistics System, and E-Commerce Website—plus four academic projects: Plant Disease Detection, CyberScan, Hospital Management, and Onscreen Monitoring. More personal projects and experiments are on GitHub.",
        links: [
            { label: "Visit GitHub", href: "https://github.com/codebyrv" }
        ]
    },
    contact: {
        text: "You can email Rijo at rijovarghese225@gmail.com. His portfolio also links to GitHub, LinkedIn, Instagram, and YouTube.",
        links: [
            { label: "Email Rijo", href: "mailto:rijovarghese225@gmail.com" },
            { label: "GitHub", href: "https://github.com/codebyrv" },
            { label: "LinkedIn", href: "https://www.linkedin.com/in/rijo-varghese225/" },
            { label: "Instagram", href: "https://instagram.com/rijo___varghese" },
            { label: "YouTube", href: "https://youtube.com/@Rijo_here" }
        ]
    },
    github: {
        text: "Rijo's GitHub profile has his code repositories, personal projects, practice work, and experiments.",
        links: [
            { label: "github.com/codebyrv", href: "https://github.com/codebyrv" }
        ]
    },
    plant: {
        text: "Plant Disease Detection is a Django-based academic system that uses digital image processing and MobileNetV2 CNN classification to identify plant leaf diseases. Technologies: Django, Python, OpenCV, and MobileNetV2.",
        links: [
            { label: "View repository", href: "https://github.com/codebyrv/plant_disease_detection" }
        ]
    },
    cyberscan: {
        text: "CyberScan is a Django-based security application that analyzes websites with VirusTotal, WHOIS, SSL, DNS, and HTML-based security checks. Technologies include Python, Django, and VirusTotal.",
        links: [
            { label: "View repository", href: "https://github.com/codebyrv/cyberscan" }
        ]
    },
    hospital: {
        text: "Hospital Management is a PHP-based hospital appointment application for managing patient appointment requests and healthcare scheduling workflows. The portfolio lists PHP and MySQL.",
        links: [
            { label: "View repository", href: "https://github.com/codebyrv/hospital_appoiment" }
        ]
    },
    monitoring: {
        text: "Onscreen Monitoring is an AI-powered online examination platform with real-time onscreen monitoring, facial tracking, and suspicious-activity detection. The portfolio lists React, Django, Face API, and JWT.",
        links: [
            { label: "View repository", href: "https://github.com/codebyrv/Onscreen_monitering" }
        ]
    },
    logistics: {
        text: "The Logistics Tracking System is an international, database-driven platform for tracking shipments and managing courier information. Technologies: Django, Python, MySQL, and JavaScript.",
        links: [
            { label: "Open live site", href: "https://matrixwweindia.com/" }
        ]
    },
    commercialLogistics: {
        text: "The Commercial Logistics System is a commercial logistics and tracking platform with database-backed workflows and Ajax interactions. Technologies: PHP, MySQL, JavaScript, and Ajax.",
        links: [
            { label: "Open live site", href: "https://matrixwwe.com/" }
        ]
    },
    ecommerce: {
        text: "The E-Commerce Website is a Django application with products, a cart, orders, and database integration. Technologies: Django, Python, SQLite, and MySQL.",
        links: [
            { label: "Open live site", href: "https://jdsenterprisesbangalore.com/" }
        ]
    }
};

const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const clearChatButton = document.getElementById("clearChat");
const chatWidget = document.getElementById("chatWidget");
const chatLauncher = document.getElementById("chatLauncher");
const chatCloseButton = document.getElementById("chatClose");
const cortanaWave = document.getElementById("cortanaWave");
let replyTimer;
let speakingTimer;

function addMessage(text, sender, links) {
    const message = document.createElement("div");
    message.className = `message ${sender}`;
    message.textContent = text;

    if (links && links.length) {
        const linkList = document.createElement("div");
        linkList.className = "message-links";

        links.forEach(({ label, href }) => {
            const link = document.createElement("a");
            link.href = href;
            link.textContent = label;

            if (href.startsWith("https://")) {
                link.target = "_blank";
                link.rel = "noopener noreferrer";
            }

            linkList.appendChild(link);
        });

        message.appendChild(linkList);
    }

    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showWelcome() {
    if (!chatMessages)
        return;

    addMessage(
        chatWidget
            ? "Hi, I'm Cortana, Rijo's portfolio guide. Ask me about projects, skills, or experience, or try one of the suggestions below."
            : "Hi, I'm Cortana. I can help you explore Rijo's skills, education, experience, projects, and contact details. What would you like to know?",
        "bot"
    );
}

function containsAny(text, terms) {
    const normalizedText = ` ${normalizeText(text)} `;

    return terms.some(term =>
        normalizedText.includes(` ${normalizeText(term)} `)
    );
}

function normalizeText(value) {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .replace(/\s+/g, " ");
}

function getPortfolioAnswer(question) {
    const text = normalizeText(question);

    if (containsAny(text, ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"])) {
        return {
            text: "Hi! I'm Cortana, your guide to Rijo's portfolio. I can tell you about his projects, skills, education, experience, or how to get in touch. What are you curious about?"
        };
    }

    if (containsAny(text, ["who is cortana", "about cortana", "cortana from halo", "cortana halo"])) {
        return {
            text: "I'm Cortana, a fictional AI from Microsoft's Halo game series and an intelligent companion to Master Chief. Rijo chose me as inspiration for this portfolio assistant. I'm a fan-inspired guide here, not an official Microsoft or Halo product. Thanks for asking!"
        };
    }

    if (containsAny(text, ["your name", "who are you", "what are you", "are you cortana", "are you an ai", "are you a bot"])) {
        return {
            text: "I'm Cortana, Rijo's portfolio assistant. I can help you explore his work, skills, experience, education, and contact details."
        };
    }

    if (containsAny(text, ["what can you do", "how can you help", "help"])) {
        return {
            text: "I can guide you through Rijo's portfolio. Ask about his projects, technologies, education, work experience, GitHub, or contact details."
        };
    }

    if (containsAny(text, ["plant disease", "plant project", "mobilenet", "leaf disease", "opencv"])) {
        return portfolioFacts.plant;
    }

    if (containsAny(text, ["cyberscan", "virus total", "virustotal", "whois"])) {
        return portfolioFacts.cyberscan;
    }

    if (containsAny(text, ["hospital", "appointment project", "hospital management"])) {
        return portfolioFacts.hospital;
    }

    if (containsAny(text, ["onscreen", "on screen", "face tracking", "face api", "online examination", "suspicious activity"])) {
        return portfolioFacts.monitoring;
    }

    if (containsAny(text, ["commercial logistics", "matrixwwe.com", "ajax"])) {
        return portfolioFacts.commercialLogistics;
    }

    if (containsAny(text, ["logistics tracking", "shipment", "courier", "matrixwweindia"])) {
        return portfolioFacts.logistics;
    }

    if (containsAny(text, ["e-commerce", "ecommerce", "online store", "shopping cart", "jds enterprises"])) {
        return portfolioFacts.ecommerce;
    }

    if (containsAny(text, ["live project", "live projects", "live site", "deployed project"])) {
        return portfolioFacts.liveProjects;
    }

    if (containsAny(text, ["academic project", "academic projects", "college project", "mca project", "bca project"])) {
        return portfolioFacts.academicProjects;
    }

    if (containsAny(text, ["all project", "all projects", "what projects", "which projects", "project list", "built"])) {
        return portfolioFacts.projects;
    }

    if (containsAny(text, ["skill", "skills", "technology", "technologies", "tech stack", "programming language", "database"])) {
        return portfolioFacts.skills;
    }

    if (containsAny(text, ["education", "degree", "study", "studies", "mca", "bca", "university"])) {
        return portfolioFacts.education;
    }

    if (containsAny(text, ["experience", "experiences", "worked", "work history", "professional background", "career", "employment", "previous role", "past role", "intern", "internship", "company", "job"])) {
        return portfolioFacts.experience;
    }

    if (containsAny(text, ["contact", "email", "reach", "hire", "linkedin", "instagram", "youtube"])) {
        return portfolioFacts.contact;
    }

    if (containsAny(text, ["github", "repository", "repositories", "repo"])) {
        return portfolioFacts.github;
    }

    if (containsAny(text, ["who is rijo", "about rijo", "tell me about rijo", "about him", "about you", "what do you do", "developer", "location", "where is rijo"])) {
        return portfolioFacts.profile;
    }

    return {
        text: "I can answer questions using Rijo's portfolio details. Try asking about his skills, education, experience, live projects, academic projects, or contact information."
    };
}

function askQuestion(question) {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || chatForm.querySelector("button").disabled)
        return;

    addMessage(trimmedQuestion, "user");
    const answer = getPortfolioAnswer(trimmedQuestion);
    const sendButton = chatForm.querySelector("button");
    const typing = document.createElement("div");
    typing.className = "typing-indicator";
    typing.setAttribute("role", "status");
    typing.setAttribute("aria-label", "Cortana is typing");
    for (let dot = 0; dot < 3; dot += 1)
        typing.appendChild(document.createElement("span"));

    chatMessages.setAttribute("aria-busy", "true");
    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    sendButton.disabled = true;

    replyTimer = window.setTimeout(() => {
        typing.remove();
        chatMessages.setAttribute("aria-busy", "false");
        addMessage(answer.text, "bot", answer.links);
        window.clearTimeout(speakingTimer);
        setCortanaSpeaking(true);
        speakingTimer = window.setTimeout(
            () => setCortanaSpeaking(false),
            Math.min(Math.max(answer.text.length * 22, 1000), 4000)
        );
        sendButton.disabled = false;
    }, 420);
}

function setCortanaSpeaking(isSpeaking) {
    if (!cortanaWave)
        return;

    cortanaWave.classList.toggle("is-active", isSpeaking);
}

if (chatForm) {
    chatForm.addEventListener("submit", event => {
        event.preventDefault();
        askQuestion(chatInput.value);
        chatInput.value = "";
    });
}

document.querySelectorAll("[data-question]").forEach(button => {
    button.addEventListener("click", () => {
        askQuestion(button.dataset.question);
    });
});

if (clearChatButton) {
    clearChatButton.addEventListener("click", () => {
        window.clearTimeout(replyTimer);
        window.clearTimeout(speakingTimer);
        setCortanaSpeaking(false);
        chatForm.querySelector("button").disabled = false;
        chatMessages.setAttribute("aria-busy", "false");
        chatMessages.replaceChildren();
        showWelcome();
        chatInput.focus();
    });
}

function setChatOpen(isOpen) {
    if (!chatWidget || !chatLauncher)
        return;

    chatWidget.classList.toggle("is-open", isOpen);
    chatWidget.setAttribute("aria-hidden", String(!isOpen));
    chatLauncher.setAttribute("aria-expanded", String(isOpen));

    if (isOpen)
        chatInput.focus();
}

if (chatCloseButton) {
    chatCloseButton.addEventListener("click", () => {
        setChatOpen(false);
        chatLauncher.focus();
    });
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && chatWidget && chatWidget.classList.contains("is-open")) {
        setChatOpen(false);
        chatLauncher.focus();
    }
});

showWelcome();
