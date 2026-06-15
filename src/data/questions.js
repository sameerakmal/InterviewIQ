export const questionBank = {
  HR: [
    "Tell me about yourself and your background.",
    "Describe a time you handled a conflict with a teammate.",
    "What is your biggest professional weakness?",
    "Where do you see yourself in five years?",
    "Tell me about a project you're most proud of.",
    "How do you handle pressure and tight deadlines?",
    "Describe a situation where you showed leadership.",
    "What motivates you to do your best work?",
    "How do you prioritise tasks when everything feels urgent?",
    "Why do you want to work at this company?",
  ],
  Technical: [
    "Explain the difference between a stack and a queue.",
    "What is the time complexity of binary search?",
    "Describe how you would design a URL shortener.",
    "What is the difference between REST and GraphQL?",
    "Explain what happens when you type a URL into a browser.",
    "What is a race condition and how do you prevent it?",
    "Describe the CAP theorem in simple terms.",
    "What is the difference between SQL and NoSQL databases?",
    "How does garbage collection work in modern languages?",
    "Explain the concept of a microservices architecture.",
  ],
  Mixed: [
    "Tell me about yourself and your technical background.",
    "Explain the difference between a process and a thread.",
    "Describe a time you debugged a difficult production issue.",
    "What is your approach to writing clean, maintainable code?",
    "How do you handle disagreement with a senior engineer?",
    "What is the difference between authentication and authorisation?",
    "Describe a project where you made a key technical decision.",
    "What is your understanding of Agile development?",
    "How do you keep your technical skills up to date?",
    "Where do you see the intersection of your soft and technical skills?",
  ],
}

export function getQuestions(type, count) {
  return questionBank[type].slice(0, count)
}
