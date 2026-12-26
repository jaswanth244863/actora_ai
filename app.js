const iconSpark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></svg>';
const initialTasks = [
  { id: 1, title: "Review product launch brief", project: "Product launch", due: "Today, 11:30 AM", priority: "high", status: "in-progress" },
  { id: 2, title: "Send the design feedback", project: "Website refresh", due: "Today, 2:00 PM", priority: "medium", status: "pending" },
  { id: 3, title: "Prepare weekly team update", project: "Operations", due: "Today, 4:30 PM", priority: "low", status: "pending" },
  { id: 4, title: "Outline Q1 goals", project: "Planning", due: "Tomorrow", priority: "medium", status: "pending" },
  { id: 5, title: "Book a table for Friday", project: "Personal", due: "Tomorrow", priority: "low", status: "completed" }
];
let tasks = JSON.parse(localStorage.getItem("actora-tasks") || "null") || initialTasks;
let currentRoute = "dashboard";
let taskFilter = "all";
let taskQuery = "";
let toastTimer;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function saveTasks() {
  localStorage.setItem("actora-tasks", JSON.stringify(tasks));
  $("#nav-count").textContent = tasks.filter((task) => task.status !== "completed").length;
}

function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("visible"), 2500);
}

function taskMarkup(task, compact = false) {
  const done = task.status === "completed";
  return `<div class="task-row${done ? " is-done" : ""}">
    <input class="task-check" type="checkbox" data-task-id="${task.id}" ${done ? "checked" : ""} aria-label="${done ? "Mark incomplete" : "Complete"} ${escapeHtml(task.title)}">
    <span class="task-copy"><span class="task-title">${escapeHtml(task.title)}</span><small>${escapeHtml(task.project)}${compact ? "" : ` · ${escapeHtml(task.due)}`}</small></span>
    <span class="priority ${task.priority}">${task.priority[0].toUpperCase() + task.priority.slice(1)}</span>
  </div>`;
}

function pageHeading(eyebrow, title, subtitle, action = "") {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${subtitle}</p></div>${action}</div>`;
}

function renderDashboard() {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const greetingIcon = hour < 12 ? "☀️" : hour < 18 ? "🌤️" : "🌙";
  const dayName = new Intl.DateTimeFormat("en", { weekday: "long" }).format(now).toUpperCase();
  const completed = tasks.filter((task) => task.status === "completed").length;
  const open = tasks.filter((task) => task.status !== "completed");
  const progress = Math.round((completed / tasks.length) * 100) || 0;
  const rows = open.slice(0, 3).map((task) => taskMarkup(task, true)).join("") || '<div class="empty-state">You’re all caught up. Enjoy the breathing room!</div>';
  return `${pageHeading(`${dayName}, YOUR WAY`, `${greeting}, Jordan ${greetingIcon}`, "A little progress each day adds up to remarkable things.", '<button class="primary-button" data-route="tasks"><span class="button-plus">+</span> New task</button>')}
    <div class="dashboard-grid">
      <div class="dashboard-main">
        <section class="hero-card">
          <div class="hero-content"><div class="hero-tag"><span></span> YOUR AI PARTNER IS READY</div><h2>A clear mind makes room for great work.</h2><p>Tell Actora what’s on your mind. We’ll help you turn it into momentum.</p><button class="primary-button" data-route="assistant">Talk to your assistant ${iconSpark}</button></div>
          <div class="hero-orbit" aria-hidden="true"><span class="orbit-core">${iconSpark}</span><i class="orbit-dot"></i></div>
        </section>
        <div class="stat-grid">
          <article class="stat-card"><div class="stat-top">Tasks in motion <span class="stat-icon">↗</span></div><div class="stat-value">${open.length.toString().padStart(2, "0")}</div><div class="stat-foot"><em>+2</em> from yesterday</div></article>
          <article class="stat-card"><div class="stat-top">Completed today <span class="stat-icon green">✓</span></div><div class="stat-value">${completed.toString().padStart(2, "0")}</div><div class="stat-foot"><em>Nice work</em> — keep it going</div></article>
          <article class="stat-card"><div class="stat-top">Focus time <span class="stat-icon orange">◷</span></div><div class="stat-value">2.4<span style="font-size:13px">h</span></div><div class="stat-foot"><em>↑ 18%</em> this week</div></article>
        </div>
        <section class="panel">
          <div class="panel-header"><div><h2 class="panel-title">Your next moves</h2><p class="panel-subtitle">The small wins that make a big day.</p></div><button class="text-link" data-route="tasks">See all tasks →</button></div>
          <div class="task-list">${rows}</div>
        </section>
      </div>
      <div class="dashboard-side">
        <section class="panel focus-panel">
          <div class="panel-header"><div class="focus-heading"><span class="focus-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v3m0 12v3m9-9h-3M6 12H3m15.4-6.4-2.1 2.1M7.7 16.3l-2.1 2.1m12.8 0-2.1-2.1M7.7 7.7 5.6 5.6"/><circle cx="12" cy="12" r="5"/></svg></span><div><h2 class="panel-title">Today’s focus</h2><p class="panel-subtitle">You’re building a great rhythm.</p></div></div></div>
          <div class="focus-progress"><div class="progress-track"><div class="progress-fill" style="width:${Math.max(12, progress)}%"></div></div><span class="progress-label">${progress}%</span></div>
          <div class="focus-footer"><span><strong>${completed} of ${tasks.length}</strong> tasks complete</span><span>Daily goal</span></div>
          <p class="focus-quote"><strong>Little reminder</strong><br>Focus on what matters. The rest can wait.</p>
        </section>
        <section class="panel agenda-panel">
          <div class="panel-header"><div><h2 class="panel-title">Coming up</h2><p class="panel-subtitle">A gentle plan for your day.</p></div><button class="text-link" data-route="insights">Today</button></div>
          <div class="agenda-row"><span class="agenda-time">10:00</span><i class="agenda-marker"></i><span class="agenda-copy"><strong>Deep work session</strong><small>Product launch brief · 90 min</small></span></div>
          <div class="agenda-row"><span class="agenda-time">12:30</span><i class="agenda-marker"></i><span class="agenda-copy"><strong>Lunch & reset</strong><small>A moment away from your screen</small></span></div>
          <div class="agenda-row"><span class="agenda-time">15:00</span><i class="agenda-marker"></i><span class="agenda-copy"><strong>Team check-in</strong><small>Weekly product sync · 30 min</small></span></div>
        </section>
        <section class="panel">
          <div class="panel-header"><div><h2 class="panel-title">A note from Actora</h2></div><span style="color:#a28eee;font-size:14px">✦</span></div>
          <p style="margin:0;color:#858999;font-size:10px;line-height:1.7">You’ve protected <strong style="color:#5148a8">3 hours of focus</strong> this week. That’s real progress — take a second to appreciate it.</p>
        </section>
      </div>
    </div>`;
}

function renderTasks() {
  const filters = ["all", "pending", "in-progress", "completed"];
  const countFor = (filter) => filter === "all" ? tasks.length : tasks.filter((task) => task.status === filter).length;
  let shown = tasks.filter((task) => taskFilter === "all" || task.status === taskFilter);
  if (taskQuery) shown = shown.filter((task) => `${task.title} ${task.project}`.toLowerCase().includes(taskQuery.toLowerCase()));
  const rows = shown.map((task) => `<div class="task-table-row"><span class="task-copy"><input class="task-check" type="checkbox" data-task-id="${task.id}" ${task.status === "completed" ? "checked" : ""} aria-label="Toggle ${escapeHtml(task.title)}"><span><span class="task-title">${escapeHtml(task.title)}</span><small>${escapeHtml(task.project)}</small></span></span><span class="task-date">${escapeHtml(task.due)}</span><span class="task-status ${task.status}">${task.status === "in-progress" ? "In progress" : task.status === "completed" ? "Completed" : "To do"}</span><button class="task-row-menu" data-delete-id="${task.id}" aria-label="Delete ${escapeHtml(task.title)}">···</button></div>`).join("");
  const tabs = filters.map((filter) => `<button class="filter-tab${taskFilter === filter ? " active" : ""}" data-filter="${filter}">${filter === "all" ? "All" : filter === "in-progress" ? "In progress" : filter === "completed" ? "Completed" : "To do"} <span>${countFor(filter)}</span></button>`).join("");
  return `${pageHeading("MAKE SPACE FOR WHAT MATTERS", "My tasks", "A clear view of what’s next, what’s moving, and what’s done.", '<button class="primary-button" data-focus-add><span class="button-plus">+</span> Add a task</button>')}
    <div class="task-toolbar"><div class="filter-tabs">${tabs}</div><input class="task-search" id="task-search" type="search" value="${escapeHtml(taskQuery)}" placeholder="Search your tasks..." aria-label="Search tasks"></div>
    <form class="add-task-form" id="add-task-form"><input class="inline-input" id="new-task-title" placeholder="What would you like to get done?" aria-label="New task name" required><button class="primary-button" type="submit"><span class="button-plus">+</span> Add task</button></form>
    <section class="panel"><div class="panel-header"><div><h2 class="panel-title">All your tasks</h2><p class="panel-subtitle">${shown.length} ${shown.length === 1 ? "task" : "tasks"} in this view</p></div><button class="secondary-button" data-route="assistant">${iconSpark} Plan with AI</button></div>
      <div class="task-table"><div class="task-table-head"><span>Task</span><span>Due date</span><span>Status</span><span></span></div>${rows || '<div class="empty-state">Nothing here yet. Add a task to get started.</div>'}</div></section>`;
}

function renderAssistant() {
  return `${pageHeading("A LITTLE HELP, RIGHT ON TIME", "Your AI assistant", "Think out loud. Make a plan. Get the important things done.", '<button class="secondary-button" id="clear-chat">↻ New conversation</button>')}
    <div class="assistant-layout">
      <section class="panel chat-panel">
        <div class="chat-head"><span class="assistant-avatar">${iconSpark}</span><span class="chat-head-copy"><strong>Actora Assistant</strong><small><i class="online-dot"></i> Here with you, whenever you need</small></span><span class="chat-menu">···</span></div>
        <div class="chat-messages" id="chat-messages"><div class="day-divider">TODAY</div>
          <div class="message"><span class="message-badge">A</span><div class="message-body"><div class="message-bubble">Hey Jordan! 👋 I’m here to help you turn a busy day into a doable one. What’s on your mind?</div><small class="message-time">Just now</small></div></div>
          <div class="chat-suggestions"><button class="suggestion-chip" data-prompt="Help me plan my day">Help me plan my day</button><button class="suggestion-chip" data-prompt="Break a big task into steps">Break a big task into steps</button><button class="suggestion-chip" data-prompt="I feel a little stuck">I feel a little stuck</button></div>
        </div>
        <div class="composer-area"><form class="composer" id="chat-form"><textarea class="composer-input" id="chat-input" rows="1" placeholder="Tell me what you’re thinking..." aria-label="Message your AI assistant"></textarea><button class="send-button" type="submit" aria-label="Send message"><svg viewBox="0 0 24 24"><path d="m21 3-7.5 18-3.8-7.7L2 9.5 21 3Z"/><path d="M9.7 13.3 21 3"/></svg></button></form><p class="composer-note">Actora can make mistakes. Your thoughts stay in this workspace.</p></div>
      </section>
      <aside class="assistant-side">
        <section class="panel"><h2 class="panel-title">Ways I can help</h2>
          <div class="capability"><span class="capability-icon">↗</span><span><strong>Make a clear plan</strong><p>Turn a big goal into small, doable steps.</p></span></div>
          <div class="capability"><span class="capability-icon">◉</span><span><strong>Find your focus</strong><p>Figure out what matters most right now.</p></span></div>
          <div class="capability"><span class="capability-icon">✧</span><span><strong>Get unstuck</strong><p>Talk through what’s slowing you down.</p></span></div>
        </section>
        <section class="panel"><h2 class="panel-title">A good place to start</h2><p class="panel-subtitle" style="line-height:1.7">“I have a lot to do this week and don’t know where to begin.”</p><button class="text-link" data-prompt="I have a lot to do this week and don't know where to begin.">Try this prompt →</button></section>
        <section class="panel assistant-tip"><strong>💜 Your space, your pace.</strong><br>There’s no wrong way to start. A rough thought is more than enough.</section>
      </aside>
    </div>`;
}

function renderInsights() {
  const bars = [36, 58, 46, 76, 62, 88, 69].map((height, index) => `<div class="chart-column"><span class="chart-bar" style="height:${height * .78}%"></span><span class="chart-bar${index === 5 ? " current" : ""}" style="height:${height}%"></span></div>`).join("");
  const days = ["M", "T", "W", "T", "F", "S", "S"].map((day, index) => `<span class="streak-day ${index < 5 ? "done" : ""}"><i class="streak-dot">${index < 5 ? "✓" : "·"}</i>${day}</span>`).join("");
  return `${pageHeading("NOTICE YOUR MOMENTUM", "Your insights", "A little perspective on all the good work you’re doing.", '<button class="secondary-button" id="insight-period">This week⌄</button>')}
    <div class="insights-grid">
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Your productivity</h2><p class="panel-subtitle">Tasks completed over the last 7 days</p></div><span class="stat-icon green">↗</span></div><div class="chart-summary"><strong>28</strong><span>↑ 14% from last week</span></div><div class="bar-chart">${bars}</div><div class="chart-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></section>
      <div class="dashboard-side"><section class="insight-highlight"><span class="small-label">A pattern worth noticing</span><strong>You do your best work before noon.</strong><p>You’ve finished 64% of your important tasks in the morning. Try protecting that time for focused work.</p></section>
        <section class="panel"><h2 class="panel-title">Your week at a glance</h2><div style="margin-top:9px"><div class="metric-row"><span>Tasks completed</span><strong>28</strong></div><div class="metric-row"><span>Focus time</span><strong>12.5 hrs</strong></div><div class="metric-row"><span>Daily average</span><strong>4 tasks</strong></div><div class="metric-row"><span>Current streak</span><strong>5 days 🔥</strong></div></div></section></div>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Your consistency</h2><p class="panel-subtitle">Showing up is the hardest part. You’re doing it.</p></div><span class="priority low">5 day streak</span></div><div class="streak-row">${days}</div></section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Small wins count</h2><p class="panel-subtitle">This week, you made space for meaningful work.</p></div></div><p style="color:#777b8b;font-size:11px;line-height:1.8">You’ve reclaimed <strong style="color:#5e51ce">2 hours and 40 minutes</strong> by keeping your tasks organized. Keep celebrating the progress, not just the finish line.</p></section>
    </div>`;
}

function renderFeatures() {
  const features = [
    { icon: "✎", title: "Describe What You Want", category: "GOAL TO PLAN", description: "Share your goal in plain language and turn a big idea into clear, manageable next steps.", preview: "“Prepare for exams”" },
    { icon: "⌁", title: "Voice to Action", category: "SPEAK NATURALLY", description: "Say what’s on your mind and transform spoken thoughts into actions you can follow.", preview: "Speak your next goal" },
    { icon: "↗", title: "Priority", category: "FIND YOUR FOCUS", description: "See what deserves your attention first, what can come next, and what can wait.", preview: "Do first · Do next · Do later" },
    { icon: "◉", title: "Task Autopsy", category: "GET UNSTUCK", description: "Notice where you’re stuck and find a practical way to pick up where you left off.", preview: "Understand the blocker" },
    { icon: "✦", title: "Digital Employee", category: "WORK, DELEGATED", description: "Imagine an AI worker that can take on a task and share what it completed for you.", preview: "Work done · Progress explained" },
    { icon: "✓", title: "Operation Rescue", category: "A WAY FORWARD", description: "When a task stalls, get support to recover your momentum and move it toward done.", preview: "Your task, back in motion" }
  ];
  const cards = features.map((feature, index) => `<article class="feature-card">
    <div class="feature-card-top"><span class="feature-icon feature-tone-${index + 1}">${feature.icon}</span><span class="feature-number">0${index + 1}</span></div>
    <div class="feature-category">${feature.category}</div>
    <h2>${feature.title}</h2>
    <p>${feature.description}</p>
    <div class="feature-preview"><span>${feature.preview}</span><span class="feature-status">Coming soon</span></div>
  </article>`).join("");
  return `${pageHeading("FROM INTENTION TO EXECUTION", "Six ways to move forward", "A look at the capabilities Actora is designed to bring together.")}
    <section class="features-banner"><div><span class="features-banner-label">${iconSpark} THE ACTORA TOOLKIT</span><h2>More than a to-do list.</h2><p>From your first idea to the finish line, Actora is designed to help you make progress at every step.</p></div><span class="features-banner-count"><strong>06</strong><small>FEATURES</small></span></section>
    <div class="feature-grid">${cards}</div>`;
}

function renderSettings() {
  return `${pageHeading("MAKE ACTORA YOUR OWN", "Settings", "A few small preferences to make this space feel like yours.")}
    <div class="settings-layout"><nav class="panel settings-menu" aria-label="Settings sections"><button class="settings-tab active">◉ <span>Preferences</span></button><button class="settings-tab">♧ <span>Notifications</span></button><button class="settings-tab">♙ <span>Account</span></button></nav>
      <div><section class="panel settings-section"><div class="panel-header"><div><h2 class="panel-title">Your preferences</h2><p class="panel-subtitle">Shape how Actora works alongside you.</p></div></div>
        <div class="settings-row"><div><strong>Daily check-in</strong><p>A gentle nudge to help you set an intention each morning.</p></div><button class="switch" role="switch" aria-checked="true" aria-label="Daily check-in"></button></div>
        <div class="settings-row"><div><strong>Celebrate completed tasks</strong><p>Get a little moment of recognition when you finish a task.</p></div><button class="switch" role="switch" aria-checked="true" aria-label="Celebrate completed tasks"></button></div>
        <div class="settings-row"><div><strong>Weekly reflection</strong><p>A thoughtful summary of the progress you’ve made.</p></div><button class="switch" role="switch" aria-checked="false" aria-label="Weekly reflection"></button></div>
        <div class="settings-row"><div><strong>Your week starts on</strong><p>Choose when your planning week begins.</p></div><select class="select-control" aria-label="First day of the week"><option>Monday</option><option>Sunday</option></select></div>
      </section>
      <section class="panel settings-section"><div class="panel-header"><div><h2 class="panel-title">Your workspace</h2><p class="panel-subtitle">The details of your personal space.</p></div></div><div class="settings-row"><div><strong>Workspace name</strong><p>Personal workspace</p></div><button class="text-link" id="edit-workspace">Edit</button></div><div class="settings-row"><div><strong>AI assistance</strong><p>Your assistant is ready whenever you are.</p></div><span class="priority low">Enabled</span></div></section></div>
    </div>`;
}

const pageRenderers = { dashboard: renderDashboard, tasks: renderTasks, assistant: renderAssistant, features: renderFeatures, insights: renderInsights, settings: renderSettings };
const pageNames = { dashboard: "Overview", tasks: "My tasks", assistant: "AI assistant", features: "Features", insights: "Insights", settings: "Settings" };

function navigate(route, fromHistory = false) {
  currentRoute = pageRenderers[route] ? route : "dashboard";
  if (!fromHistory && location.hash !== `#${currentRoute}`) {
    history.pushState({ route: currentRoute }, "", `#${currentRoute}`);
  }
  $("#page-label").textContent = pageNames[currentRoute];
  $$(".nav-link[data-route]").forEach((link) => link.classList.toggle("active", link.dataset.route === currentRoute));
  $("#page-content").innerHTML = pageRenderers[currentRoute]();
  $("#sidebar").classList.remove("open");
  bindPageActions();
}

function bindPageActions() {
  $$("[data-route]", $("#page-content")).forEach((button) => button.addEventListener("click", () => navigate(button.dataset.route)));
  $$(".task-check", $("#page-content")).forEach((checkbox) => checkbox.addEventListener("change", () => {
    const task = tasks.find((item) => item.id === Number(checkbox.dataset.taskId));
    if (!task) return;
    task.status = checkbox.checked ? "completed" : "pending";
    saveTasks();
    navigate(currentRoute);
    toast(checkbox.checked ? "A little win, nicely done!" : "Task moved back to your list.");
  }));
  $$("[data-filter]", $("#page-content")).forEach((button) => button.addEventListener("click", () => {
    taskFilter = button.dataset.filter;
    navigate("tasks");
  }));
  const search = $("#task-search");
  if (search) search.addEventListener("input", () => {
    taskQuery = search.value;
    const position = search.selectionStart;
    navigate("tasks");
    $("#task-search").focus();
    $("#task-search").setSelectionRange(position, position);
  });
  const addForm = $("#add-task-form");
  if (addForm) addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = $("#new-task-title").value.trim();
    if (!title) return;
    tasks.unshift({ id: Date.now(), title, project: "Personal", due: "Today", priority: "medium", status: "pending" });
    saveTasks();
    taskFilter = "all";
    taskQuery = "";
    navigate("tasks");
    toast("Task added. You’ve got this!");
  });
  const focusAdd = $("[data-focus-add]", $("#page-content"));
  if (focusAdd) focusAdd.addEventListener("click", () => $("#new-task-title").focus());
  $$("[data-delete-id]", $("#page-content")).forEach((button) => button.addEventListener("click", () => {
    tasks = tasks.filter((task) => task.id !== Number(button.dataset.deleteId));
    saveTasks();
    navigate("tasks");
    toast("Task removed.");
  }));
  const chatForm = $("#chat-form");
  if (chatForm) chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage($("#chat-input").value);
  });
  $$("[data-prompt]", $("#page-content")).forEach((button) => button.addEventListener("click", () => {
    const input = $("#chat-input");
    input.value = button.dataset.prompt;
    input.focus();
  }));
  const clearChat = $("#clear-chat");
  if (clearChat) clearChat.addEventListener("click", () => {
    navigate("assistant");
    toast("A fresh conversation, whenever you’re ready.");
  });
  $$(".switch", $("#page-content")).forEach((button) => button.addEventListener("click", () => {
    const enabled = button.getAttribute("aria-checked") === "true";
    button.setAttribute("aria-checked", String(!enabled));
    toast(`${button.getAttribute("aria-label")} ${enabled ? "turned off" : "turned on"}.`);
  }));
  const editWorkspace = $("#edit-workspace");
  if (editWorkspace) editWorkspace.addEventListener("click", () => toast("Workspace name is up to date."));
  const period = $("#insight-period");
  if (period) period.addEventListener("click", () => toast("Showing your progress for this week."));
}

function sendMessage(raw) {
  const text = raw.trim();
  if (!text) return;
  const messages = $("#chat-messages");
  const userMessage = document.createElement("div");
  userMessage.className = "message user";
  userMessage.innerHTML = `<span class="message-badge">JD</span><div class="message-body"><div class="message-bubble">${escapeHtml(text)}</div><small class="message-time">Just now</small></div>`;
  messages.append(userMessage);
  $("#chat-input").value = "";
  const thinking = document.createElement("div");
  thinking.className = "message";
  thinking.innerHTML = '<span class="message-badge">A</span><div class="message-body"><div class="message-bubble">Let me think that through with you…</div><small class="message-time">Just now</small></div>';
  messages.append(thinking);
  messages.scrollTop = messages.scrollHeight;
  setTimeout(() => {
    const answer = /plan|day|week|schedule/i.test(text)
      ? "Let’s make this feel lighter. Start with one important thing, then give yourself room to breathe:\n\n1. Pick the task that would make today feel meaningful.\n2. Give it 45 minutes of focused attention.\n3. Take a real break, then choose one small follow-up.\n\nWant to tell me what’s on your list? I can help you prioritize it."
      : /stuck|overwhelm|don't know|dont know|hard/i.test(text)
        ? "That makes sense — when everything feels important, it’s hard to find a starting point. Let’s make it smaller: what’s one thing you could do in the next ten minutes? We don’t have to solve the whole thing right now."
        : `I hear you. "${text}" is a good place to start. We can take it one step at a time — what would feel like a small, useful first move?`;
    thinking.querySelector(".message-bubble").textContent = answer;
    messages.scrollTop = messages.scrollHeight;
  }, 650);
}

document.addEventListener("click", (event) => {
  const routeButton = event.target.closest("[data-route]");
  if (routeButton && !$("#page-content").contains(routeButton)) navigate(routeButton.dataset.route);
});

function syncRouteFromLocation() {
  const route = location.hash.slice(1) || "dashboard";
  if (route !== currentRoute) navigate(route, true);
}

window.addEventListener("popstate", syncRouteFromLocation);
window.addEventListener("hashchange", syncRouteFromLocation);
$$(".nav-link[data-route]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.route)));
$("#mobile-menu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#today-label").textContent = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(new Date());
saveTasks();
navigate(location.hash.slice(1) || "dashboard");
