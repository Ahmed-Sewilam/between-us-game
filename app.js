const QUESTION_BANK = {
  Mixed: [
    "What’s one memory with me you’ll never forget?",
    "What is something small I do that always makes you smile?",
    "If we could teleport anywhere tonight, where would we go?",
    "What do you think we will laugh about ten years from now?",
    "What is one thing you wish we did more often together?",
    "Which song feels the most like our friendship?",
    "What was your first honest impression of me?",
    "What is a challenge you think we could beat as a team?",
    "Which one of us would survive longest on a deserted island—and why?",
    "What is something you appreciate about me but rarely say?",
    "What would the perfect day together look like?",
    "Which shared moment deserves its own holiday?",
    "What new skill should we learn together?",
    "What is one place that reminds you of me?",
    "What would our future selves thank us for doing now?",
  ],
  "Fun & Random": [
    "If our friendship had a movie title, what would it be?",
    "Which one of us would accidentally become internet famous?",
    "What ridiculous business should we start together?",
    "If I were a food, what food would I be?",
    "Which fictional world would be the most fun for us to visit?",
    "What is the funniest thing we have ever done together?",
    "If we swapped lives for one day, what would surprise you most?",
    "What would our friendship mascot look like?",
    "Which one of us is more likely to win a game show?",
    "What is our most chaotic shared idea?",
    "Which three snacks would we take on a road trip?",
    "What superpower would make us the funniest team?",
    "Which one of us would be the better secret agent?",
    "What is the most unnecessary competition we could start?",
    "If we opened a café, what would its name be?",
  ],
  "Deep & Real": [
    "What’s one memory with me you’ll never forget?",
    "When have you felt most supported by me?",
    "What is something you want me to understand better about you?",
    "How do you think our friendship has changed you?",
    "What quality in me do you value the most?",
    "What is one dream you hope we are still talking about years from now?",
    "When do you feel most comfortable being yourself around me?",
    "What is one promise you want us to keep to each other?",
    "What do you think makes our connection different?",
    "What is something you appreciate about me but rarely say?",
    "What difficult moment made our friendship stronger?",
    "What do you hope never changes between us?",
    "What is one way I could support you better?",
    "Which part of yourself do you feel safest sharing with me?",
    "What do you hope we remember about this chapter of our lives?",
  ],
};

const REACTIONS = ["💛", "😂", "🥹", "🤝"];
const app = document.querySelector("#app");

const state = {
  stage: "setup",
  names: ["You", "Your Friend"],
  draftNames: ["", ""],
  category: "Mixed",
  rounds: 10,
  round: 0,
  activePlayer: 0,
  answers: ["", ""],
  answerDraft: "",
  reactions: ["", ""],
  replyDraft: "",
  history: [],
  customQuestions: [],
  customDraft: "",
};

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function questions() {
  return [...state.customQuestions, ...QUESTION_BANK[state.category]];
}

function currentQuestion() {
  const list = questions();
  return list[state.round % list.length];
}

function connection() {
  const revealed = state.stage === "reveal" ? 1 : 0;
  return Math.min(100, 42 + Math.round(((state.round + revealed) / state.rounds) * 58));
}

function resetRound() {
  state.activePlayer = 0;
  state.answers = ["", ""];
  state.answerDraft = "";
  state.reactions = ["", ""];
  state.replyDraft = "";
}

function restart() {
  state.stage = "setup";
  state.round = 0;
  state.history = [];
  resetRound();
  render();
}

function header() {
  const playerChips = state.names.map((name, index) => {
    const active = state.stage !== "setup" && state.stage !== "reveal" && state.activePlayer === index;
    return `
      <div class="player-chip player-${index + 1} ${active ? "active" : ""}">
        <span class="avatar" aria-hidden="true">${index === 0 ? "☺" : "☻"}</span>
        <span>${escapeHtml(name)}</span>
        ${state.answers[index] ? '<span class="ready-dot" title="Answer locked">✓</span>' : ""}
      </div>`;
  }).join("");

  return `
    <header class="topbar">
      <button class="brand" data-action="restart" aria-label="Return to game setup">
        <span class="brand-mark" aria-hidden="true"><span>•‿•</span><span>•ᴗ•</span></span>
        <span>Between Us</span>
      </button>
      <div class="player-strip" aria-label="Players">${playerChips}</div>
    </header>`;
}

function setupScreen() {
  const moodButtons = ["Mixed", "Fun & Random", "Deep & Real"].map((mood) => `
    <button type="button" data-action="mood" data-value="${escapeHtml(mood)}" class="${state.category === mood ? "selected" : ""}">${escapeHtml(mood)}</button>`).join("");

  const customList = state.customQuestions.length ? `
    <div class="custom-question-list" aria-label="Custom questions">
      ${state.customQuestions.map((item, index) => `
        <button type="button" data-action="remove-custom" data-index="${index}" title="Remove custom question">
          <span>${escapeHtml(item)}</span><b aria-hidden="true">×</b>
        </button>`).join("")}
    </div>` : "";

  return `
    <section class="setup-wrap">
      <div class="setup-copy">
        <span class="eyebrow">A game for two</span>
        <h1>How well do you <span>really</span> know each other?</h1>
        <p>Take turns answering the same question in private. Once you both lock in, reveal your answers and keep the conversation going.</p>
        <div class="mini-steps" aria-label="How to play"><span><b>1</b> Answer</span><span><b>2</b> Pass</span><span><b>3</b> Reveal</span></div>
      </div>
      <form class="setup-card" id="setup-form">
        <div class="card-kicker">Set up your game</div>
        <label>Your name
          <input id="name-one" value="${escapeHtml(state.draftNames[0])}" placeholder="You" maxlength="18" autocomplete="off" />
        </label>
        <label>Friend’s name
          <input id="name-two" value="${escapeHtml(state.draftNames[1])}" placeholder="Your Friend" maxlength="18" autocomplete="off" />
        </label>
        <fieldset><legend>Question mood</legend><div class="choice-row">${moodButtons}</div></fieldset>
        <label>Number of rounds
          <select id="round-count">
            <option value="5" ${state.rounds === 5 ? "selected" : ""}>5 — Quick game</option>
            <option value="10" ${state.rounds === 10 ? "selected" : ""}>10 — Just right</option>
            <option value="15" ${state.rounds === 15 ? "selected" : ""}>15 — Long talk</option>
          </select>
        </label>
        <div class="custom-question-block">
          <label for="custom-question">Add your own question <span>(optional)</span></label>
          <div class="custom-question-row">
            <input id="custom-question" value="${escapeHtml(state.customDraft)}" placeholder="Ask something only you two would know…" maxlength="140" autocomplete="off" />
            <button type="button" data-action="add-custom" ${state.customDraft.trim() ? "" : "disabled"}>Add</button>
          </div>
          ${customList}
        </div>
        <button class="primary-button" type="submit"><span>✦</span> Start the game</button>
      </form>
    </section>`;
}

function progressDots() {
  return Array.from({ length: state.rounds }, (_, index) => {
    const className = index < state.round ? "done" : index === state.round ? "current" : "";
    return `<span class="${className}">${index + 1}</span>`;
  }).join("");
}

function connectionCard() {
  const score = connection();
  const stars = Array.from({ length: 5 }, (_, index) => `<span class="${index < Math.ceil(score / 20) ? "filled" : ""}">★</span>`).join("");
  return `
    <aside class="connection-card">
      <h2>Connection <strong>${score}%</strong></h2>
      <div class="heart-character">♥<span>•‿•</span></div>
      <div class="meter"><span style="width:${score}%"></span></div>
      <div class="stars" aria-label="${Math.ceil(score / 20)} of 5 connection stars">${stars}</div>
    </aside>`;
}

function promptContent() {
  const question = escapeHtml(currentQuestion());
  const name = escapeHtml(state.names[state.activePlayer]);

  if (state.stage === "handoff") {
    return `
      <div class="handoff-state">
        <div class="locked-icon">✓</div>
        <h1>Answer locked!</h1>
        <p>Pass the device to <strong>${escapeHtml(state.names[1])}</strong>. Your answer stays hidden.</p>
        <button class="primary-button" data-action="pass">I’m ${escapeHtml(state.names[1])} — continue</button>
      </div>`;
  }

  if (state.stage === "reveal") {
    const resultCards = state.answers.map((answer, index) => `
      <div class="answer-result">
        <span>${escapeHtml(state.names[index])} said</span>
        <p>${escapeHtml(answer)}</p>
        <div class="reaction-row" aria-label="React to ${escapeHtml(state.names[index])}'s answer">
          ${REACTIONS.map((reaction) => `<button data-action="react" data-index="${index}" data-value="${reaction}" class="${state.reactions[index] === reaction ? "selected" : ""}" aria-label="React ${reaction}">${reaction}</button>`).join("")}
        </div>
      </div>`).join("");
    return `
      <div class="reveal-state">
        <h1>Time to reveal!</h1>
        <div class="answer-grid">${resultCards}</div>
        <label class="follow-up-field">Reply or add a follow-up note <span>(optional)</span>
          <input id="follow-up" value="${escapeHtml(state.replyDraft)}" placeholder="That reminds me of…" maxlength="180" autocomplete="off" />
        </label>
        <button class="primary-button" data-action="next">${state.round + 1 === state.rounds ? "See final score" : "Next question"} <span>→</span></button>
      </div>`;
  }

  if (state.stage === "answer") {
    return `
      <form class="answer-form" id="answer-form">
        <span class="turn-badge">${name}’s private answer</span>
        <h1>${question}</h1>
        <label class="sr-only" for="answer">Your answer</label>
        <textarea id="answer" placeholder="Type what you really think…" maxlength="320" autofocus>${escapeHtml(state.answerDraft)}</textarea>
        <div class="answer-meta"><span>Only reveal when both reply</span><span id="char-count">${state.answerDraft.length}/320</span></div>
        <button class="primary-button" id="lock-answer" type="submit" ${state.answerDraft.trim() ? "" : "disabled"}><span>🔒</span> Lock in answer</button>
      </form>`;
  }

  return `
    <div class="prompt-state">
      <span class="turn-badge">${name}’s turn</span>
      <h1>${question}</h1>
      <button class="primary-button" data-action="open-answer"><span>✦</span> Answer this question</button>
    </div>`;
}

function gameScreen() {
  return `
    <section class="game-board">
      <div class="card-stack">
        <div class="stack-card yellow"></div><div class="stack-card coral"></div>
        <article class="question-card">
          <div class="category-pill">♥ ${escapeHtml(state.category)}</div>
          <p class="round-label">Round ${state.round + 1} of ${state.rounds}</p>
          ${promptContent()}
        </article>
      </div>
      ${connectionCard()}
      <div class="reveal-note"><span>◉</span> Answers are revealed after both respond.</div>
      <div class="round-progress" aria-label="Round ${state.round + 1} of ${state.rounds}">${progressDots()}</div>
    </section>`;
}

function finishScreen() {
  const recap = state.history.map((item, index) => `
    <details class="recap-round" ${index === 0 ? "open" : ""}>
      <summary><span>${index + 1}</span>${escapeHtml(item.question)}</summary>
      <div class="recap-answers">
        <p><b>${escapeHtml(state.names[0])}</b>${escapeHtml(item.answers[0])} ${item.reactions[0] ? `<em>${item.reactions[0]}</em>` : ""}</p>
        <p><b>${escapeHtml(state.names[1])}</b>${escapeHtml(item.answers[1])} ${item.reactions[1] ? `<em>${item.reactions[1]}</em>` : ""}</p>
        ${item.reply ? `<p class="recap-reply"><b>Follow-up note</b>${escapeHtml(item.reply)}</p>` : ""}
      </div>
    </details>`).join("");

  return `
    <section class="finish-card recap-card">
      <div class="finish-summary">
        <div class="finish-icon">♥</div><span class="eyebrow">Game complete</span>
        <h1>You made it through ${state.rounds} rounds!</h1>
        <p>Every honest answer adds a little more to your connection. Your recap is saved on this device.</p>
        <div class="final-score">100% <span>connection</span></div>
        <button class="primary-button" data-action="restart"><span>↻</span> Play again</button>
      </div>
      <div class="recap-list">
        <div class="recap-heading"><span>Round recap</span><small>${escapeHtml(state.names[0])} + ${escapeHtml(state.names[1])}</small></div>
        ${recap}
      </div>
    </section>`;
}

function render(preserveScroll = false) {
  const scrollY = window.scrollY;
  const body = state.stage === "setup" ? setupScreen() : state.stage === "finished" ? finishScreen() : gameScreen();
  app.innerHTML = `<div class="game-shell">${header()}<div class="confetti" aria-hidden="true"></div>${body}</div>`;
  if (preserveScroll) requestAnimationFrame(() => window.scrollTo({ top: scrollY }));
  if (state.stage === "answer") requestAnimationFrame(() => document.querySelector("#answer")?.focus());
}

app.addEventListener("input", (event) => {
  const target = event.target;
  if (target.id === "name-one") state.draftNames[0] = target.value;
  if (target.id === "name-two") state.draftNames[1] = target.value;
  if (target.id === "custom-question") {
    state.customDraft = target.value;
    const button = app.querySelector('[data-action="add-custom"]');
    if (button) button.disabled = !state.customDraft.trim();
  }
  if (target.id === "answer") {
    state.answerDraft = target.value;
    const counter = app.querySelector("#char-count");
    const lock = app.querySelector("#lock-answer");
    if (counter) counter.textContent = `${state.answerDraft.length}/320`;
    if (lock) lock.disabled = !state.answerDraft.trim();
  }
  if (target.id === "follow-up") state.replyDraft = target.value;
});

app.addEventListener("change", (event) => {
  if (event.target.id === "round-count") state.rounds = Number(event.target.value);
});

app.addEventListener("keydown", (event) => {
  if (event.target.id === "custom-question" && event.key === "Enter") {
    event.preventDefault();
    addCustomQuestion();
  }
});

function addCustomQuestion() {
  const next = state.customDraft.trim();
  if (!next || state.customQuestions.includes(next)) return;
  state.customQuestions.push(next);
  state.customDraft = "";
  render(true);
}

app.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const action = control.dataset.action;

  if (action === "restart") return restart();
  if (action === "mood") { state.category = control.dataset.value; return render(true); }
  if (action === "add-custom") return addCustomQuestion();
  if (action === "remove-custom") {
    state.customQuestions.splice(Number(control.dataset.index), 1);
    return render(true);
  }
  if (action === "open-answer") { state.answerDraft = ""; state.stage = "answer"; return render(); }
  if (action === "pass") { state.activePlayer = 1; state.stage = "question"; return render(); }
  if (action === "react") {
    state.reactions[Number(control.dataset.index)] = control.dataset.value;
    return render(true);
  }
  if (action === "next") {
    state.history.push({
      question: currentQuestion(),
      answers: [...state.answers],
      reactions: [...state.reactions],
      reply: state.replyDraft.trim(),
    });
    if (state.round + 1 >= state.rounds) {
      state.stage = "finished";
      localStorage.setItem("between-us-last-game", JSON.stringify({ names: state.names, category: state.category, completedAt: new Date().toISOString(), rounds: state.history }));
    } else {
      state.round += 1;
      resetRound();
      state.stage = "question";
    }
    return render();
  }
});

app.addEventListener("submit", (event) => {
  event.preventDefault();
  if (event.target.id === "setup-form") {
    state.names = [state.draftNames[0].trim() || "You", state.draftNames[1].trim() || "Your Friend"];
    state.draftNames = [...state.names];
    state.round = 0;
    state.history = [];
    resetRound();
    state.stage = "question";
    return render();
  }
  if (event.target.id === "answer-form") {
    if (!state.answerDraft.trim()) return;
    state.answers[state.activePlayer] = state.answerDraft.trim();
    state.answerDraft = "";
    state.stage = state.activePlayer === 0 ? "handoff" : "reveal";
    return render();
  }
});

render();
