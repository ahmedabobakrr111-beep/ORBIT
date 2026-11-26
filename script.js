(function startOrbitApp() {
    function mountOrbit() {
        // ==================================
        // ORBIT - Welcome Splash, Login Gate & Editable Profile
        // ==================================

        const ORBIT_AUTH_KEY = "orbitLoggedInUser";
        const ORBIT_NAME_KEY = "orbitUserName";
        const ORBIT_WELCOMED_KEY = "orbitSeenWelcome";

        let orbitCurrentUser = (() => {
            try {
                return JSON.parse(localStorage.getItem(ORBIT_AUTH_KEY) || "null");
            } catch {
                return null;
            }
        })();

        let currentUserName = (
            orbitCurrentUser?.name ||
            localStorage.getItem(ORBIT_NAME_KEY) ||
            "Student"
        ).trim() || "Student";

        let hasSeenWelcome = sessionStorage.getItem(ORBIT_WELCOMED_KEY) === "true";
        let welcomeAutoTimer = null;

        const authStyle = document.createElement("style");
        authStyle.textContent = `
            body.orbit-locked {
                overflow: hidden !important;
            }

            body.orbit-locked .sidebar,
            body.orbit-locked .main,
            body.orbit-locked > *:not(#orbitWelcomeScreen):not(#orbitLoginScreen):not(#orbitNameModal):not(script):not(style) {
                visibility: hidden !important;
            }

            /* شاشة الترحيب الجرافيكية قبل تسجيل الدخول */
            #orbitWelcomeScreen.orbit-welcome-screen {
                position: fixed !important;
                inset: 0 !important;
                width: 100vw !important;
                height: 100vh !important;
                z-index: 1000001 !important;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 24px;
                box-sizing: border-box;
                overflow: hidden;
                background:
                    radial-gradient(circle at 18% 22%, rgba(85, 124, 255, .28), transparent 45%),
                    radial-gradient(circle at 82% 78%, rgba(84, 214, 208, .20), transparent 45%),
                    #060d1d;
                color: #fff;
                font-family: system-ui, -apple-system, sans-serif;
            }

            #orbitWelcomeScreen.orbit-welcome-screen.show {
                display: flex !important;
            }

            .orbit-welcome-orbits {
                position: absolute;
                inset: 0;
                pointer-events: none;
                overflow: hidden;
            }

            .orbit-ring {
                position: absolute;
                top: 50%;
                left: 50%;
                border-radius: 50%;
                border: 1px solid rgba(115, 155, 255, .16);
                transform: translate(-50%, -50%);
            }

            .orbit-ring-1 {
                width: 340px;
                height: 340px;
                animation: orbitSpinSlow 24s linear infinite;
            }

            .orbit-ring-2 {
                width: 540px;
                height: 540px;
                border-style: dashed;
                border-color: rgba(84, 214, 208, .15);
                animation: orbitSpinReverse 38s linear infinite;
            }

            .orbit-ring-3 {
                width: 760px;
                height: 760px;
                border-color: rgba(115, 155, 255, .09);
                animation: orbitSpinSlow 52s linear infinite;
            }

            .orbit-planet-dot {
                position: absolute;
                top: -6px;
                left: 50%;
                width: 12px;
                height: 12px;
                margin-left: -6px;
                border-radius: 50%;
                background: linear-gradient(135deg, #688eff, #54d6d0);
                box-shadow: 0 0 18px rgba(84, 214, 208, .85);
            }

            .orbit-glow-blob {
                position: absolute;
                width: 280px;
                height: 280px;
                border-radius: 50%;
                filter: blur(75px);
                opacity: .42;
                animation: orbitFloatBlob 7s ease-in-out infinite alternate;
            }

            .orbit-glow-blob.one {
                top: 12%;
                left: 14%;
                background: #557cff;
            }

            .orbit-glow-blob.two {
                bottom: 12%;
                right: 14%;
                background: #54d6d0;
                animation-delay: -3.5s;
            }

            .orbit-welcome-card {
                position: relative;
                z-index: 2;
                width: 100%;
                max-width: 540px;
                padding: 40px 34px;
                text-align: center;
                border: 1px solid rgba(135, 168, 255, .26);
                border-radius: 28px;
                background: linear-gradient(155deg, rgba(22, 37, 66, .92), rgba(12, 21, 39, .95));
                backdrop-filter: blur(16px);
                box-shadow: 0 30px 90px rgba(0, 0, 0, .65);
                animation: orbitHeroRise .55s cubic-bezier(.22, 1, .36, 1);
            }

            .orbit-welcome-logo {
                width: 72px;
                height: 72px;
                margin: 0 auto 18px;
                border-radius: 22px;
                display: grid;
                place-items: center;
                font-size: 32px;
                color: #fff;
                background: linear-gradient(135deg, #557cff, #54d6d0);
                box-shadow: 0 14px 36px rgba(85, 124, 255, .42);
                animation: orbitPulseLogo 2.8s ease-in-out infinite;
            }

            .orbit-welcome-pill {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 6px 14px;
                border-radius: 999px;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 1.6px;
                color: #9bb8ff;
                background: rgba(85, 124, 255, .15);
                border: 1px solid rgba(115, 155, 255, .28);
                margin-bottom: 16px;
            }

            .orbit-welcome-card h1 {
                margin: 0 0 12px;
                font-size: 34px;
                line-height: 1.2;
                color: #fff;
            }

            .orbit-welcome-card h1 .orbit-grad-text {
                background: linear-gradient(90deg, #7fa0ff, #54d6d0);
                -webkit-background-clip: text;
                background-clip: text;
                color: transparent;
            }

            .orbit-welcome-card > p {
                margin: 0 auto 24px;
                max-width: 430px;
                font-size: 14px;
                line-height: 1.7;
                color: #a6b6d4;
            }

            .orbit-welcome-perks {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 10px;
                margin-bottom: 26px;
            }

            .orbit-perk-chip {
                padding: 12px 10px;
                border-radius: 14px;
                background: rgba(25, 41, 68, .75);
                border: 1px solid rgba(130, 160, 220, .14);
                font-size: 12px;
                font-weight: 600;
                color: #dce6ff;
                animation: orbitChipStagger .5s ease both;
            }

            .orbit-perk-chip:nth-child(2) {
                animation-delay: .08s;
            }

            .orbit-perk-chip:nth-child(3) {
                animation-delay: .16s;
            }

            .orbit-welcome-cta {
                width: 100%;
                padding: 15px 22px;
                border: 0;
                border-radius: 14px;
                background: linear-gradient(105deg, #557cff, #687fff 55%, #54d6d0);
                background-size: 180% 180%;
                color: #fff;
                font-size: 15px;
                font-weight: 700;
                cursor: pointer;
                transition: transform .22s ease, box-shadow .22s ease, background-position .35s ease;
            }

            .orbit-welcome-cta:hover {
                transform: translateY(-2px);
                background-position: 100% 0;
                box-shadow: 0 12px 32px rgba(85, 124, 255, .45);
            }

            .orbit-welcome-subnote {
                margin-top: 12px;
                font-size: 11px;
                color: #7f91b2;
            }

            /* شاشة تسجيل الدخول */
            #orbitLoginScreen.orbit-login-screen {
                position: fixed !important;
                inset: 0 !important;
                width: 100vw !important;
                height: 100vh !important;
                z-index: 999999 !important;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 20px;
                box-sizing: border-box;
                background:
                    radial-gradient(circle at 20% 20%, rgba(85, 124, 255, .25), transparent 45%),
                    radial-gradient(circle at 80% 80%, rgba(84, 214, 208, .18), transparent 45%),
                    #070e1f;
                color: #fff;
                font-family: system-ui, -apple-system, sans-serif;
            }

            #orbitLoginScreen.orbit-login-screen.show {
                display: flex !important;
            }

            .orbit-login-card {
                width: 100%;
                max-width: 440px;
                padding: 34px 30px;
                border: 1px solid rgba(125, 160, 245, .28);
                border-radius: 24px;
                background: linear-gradient(155deg, #162542, #0e182c);
                box-shadow: 0 25px 80px rgba(0, 0, 0, .65);
                animation: orbitEnter .28s ease;
            }

            .orbit-login-badge {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 6px 12px;
                border-radius: 999px;
                background: rgba(85, 124, 255, .16);
                border: 1px solid rgba(110, 150, 255, .3);
                color: #9bb6ff;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 1.4px;
                margin-bottom: 16px;
            }

            .orbit-login-card h1 {
                margin: 0 0 8px;
                font-size: 28px;
                color: #fff;
            }

            .orbit-login-card h1 span {
                color: #789bff;
            }

            .orbit-login-card p {
                margin: 0 0 24px;
                color: #9aaac5;
                font-size: 13px;
                line-height: 1.6;
            }

            .orbit-login-field {
                margin-bottom: 16px;
            }

            .orbit-login-field label {
                display: block;
                margin-bottom: 7px;
                color: #c3d0ea;
                font-size: 13px;
                font-weight: 600;
            }

            .orbit-login-field input {
                box-sizing: border-box;
                width: 100%;
                padding: 13px 15px;
                border: 1px solid #33486e;
                border-radius: 12px;
                background: #101c33;
                color: #fff;
                font-size: 14px;
                outline: none;
                transition: border-color .2s ease;
            }

            .orbit-login-field input:focus {
                border-color: #6f93ff;
            }

            .orbit-login-submit {
                width: 100%;
                margin-top: 8px;
                padding: 14px;
                border: 0;
                border-radius: 12px;
                background: linear-gradient(110deg, #557cff, #687fff);
                color: #fff;
                font-size: 15px;
                font-weight: 700;
                cursor: pointer;
                transition: transform .2s ease, box-shadow .2s ease;
            }

            .orbit-login-submit:hover {
                transform: translateY(-2px);
                box-shadow: 0 10px 28px rgba(85, 124, 255, .4);
            }

            .orbit-back-welcome-btn {
                width: 100%;
                margin-top: 10px;
                padding: 10px;
                border: 0;
                border-radius: 10px;
                background: transparent;
                color: #96a8c9;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
            }

            .orbit-back-welcome-btn:hover {
                color: #fff;
            }

            .orbit-user-bar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                flex-wrap: wrap;
                padding: 12px 18px;
                margin: 14px 0 6px;
                border: 1px solid rgba(110, 150, 255, .18);
                border-radius: 14px;
                background: linear-gradient(120deg, #162542, #1c2b4a);
                color: #fff;
            }

            .orbit-user-greeting {
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
                color: #b8c7e6;
            }

            .orbit-user-name-display {
                color: #fff;
                font-weight: 700;
                font-size: 15px;
                cursor: pointer;
            }

            .orbit-user-actions {
                display: flex;
                align-items: center;
                gap: 8px;
                flex-wrap: wrap;
            }

            .orbit-edit-name-btn,
            .orbit-logout-btn {
                border: 1px solid rgba(130, 160, 220, .28);
                background: rgba(85, 124, 255, .16);
                color: #b7cbff;
                padding: 6px 12px;
                border-radius: 9px;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                transition: .2s ease;
            }

            .orbit-edit-name-btn:hover {
                background: rgba(85, 124, 255, .3);
                color: #fff;
            }

            .orbit-logout-btn {
                background: rgba(255, 82, 99, .14);
                border-color: rgba(255, 113, 128, .28);
                color: #ff9ba5;
            }

            .orbit-logout-btn:hover {
                background: rgba(255, 82, 99, .26);
                color: #fff;
            }

            #orbitNameModal.orbit-name-modal-bg {
                position: fixed !important;
                inset: 0 !important;
                z-index: 1000002 !important;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 20px;
                background: rgba(4, 10, 25, .78);
                backdrop-filter: blur(8px);
            }

            #orbitNameModal.orbit-name-modal-bg.show {
                display: flex !important;
            }

            .orbit-name-modal {
                width: 100%;
                max-width: 400px;
                padding: 26px;
                border: 1px solid #344a70;
                border-radius: 20px;
                background: #111d34;
                color: #fff;
                box-shadow: 0 20px 70px #0008;
                animation: orbitEnter .22s ease;
            }

            .orbit-name-modal h2 {
                margin: 0 0 8px;
                font-size: 21px;
            }

            .orbit-name-modal p {
                margin: 0 0 18px;
                color: #9eacc5;
                font-size: 13px;
            }

            .orbit-name-modal input {
                box-sizing: border-box;
                width: 100%;
                padding: 13px 14px;
                border: 1px solid #394c70;
                border-radius: 11px;
                outline: none;
                background: #1b2a45;
                color: #fff;
                font-size: 14px;
            }

            .orbit-name-modal input:focus {
                border-color: #7294ff;
            }

            .orbit-name-actions {
                display: flex;
                gap: 10px;
                margin-top: 18px;
            }

            .orbit-name-actions button {
                flex: 1;
                padding: 11px;
                border: 0;
                border-radius: 10px;
                font-weight: 600;
                cursor: pointer;
            }

            .orbit-name-save {
                background: linear-gradient(100deg, #557cff, #687fff);
                color: #fff;
            }

            .orbit-name-cancel {
                background: #263651;
                color: #dce6ff;
            }

            @keyframes orbitSpinSlow {
                from { transform: translate(-50%, -50%) rotate(0deg); }
                to { transform: translate(-50%, -50%) rotate(360deg); }
            }

            @keyframes orbitSpinReverse {
                from { transform: translate(-50%, -50%) rotate(360deg); }
                to { transform: translate(-50%, -50%) rotate(0deg); }
            }

            @keyframes orbitFloatBlob {
                0% { transform: translate(0, 0) scale(1); }
                100% { transform: translate(24px, -18px) scale(1.12); }
            }

            @keyframes orbitHeroRise {
                from { opacity: 0; transform: translateY(24px) scale(.97); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }

            @keyframes orbitPulseLogo {
                0%, 100% { transform: translateY(0) scale(1); }
                50% { transform: translateY(-4px) scale(1.04); }
            }

            @keyframes orbitChipStagger {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }

            @media(max-width: 520px) {
                .orbit-welcome-card {
                    padding: 28px 20px;
                }

                .orbit-welcome-card h1 {
                    font-size: 27px;
                }

                .orbit-welcome-perks {
                    grid-template-columns: 1fr;
                }
            }
        `;
        document.head.appendChild(authStyle);

        // إنشاء شاشة الترحيب الجرافيكية قبل تسجيل الدخول
        const welcomeScreen = document.createElement("div");
        welcomeScreen.className = "orbit-welcome-screen";
        welcomeScreen.id = "orbitWelcomeScreen";
        welcomeScreen.innerHTML = `
            <div class="orbit-welcome-orbits">
                <div class="orbit-glow-blob one"></div>
                <div class="orbit-glow-blob two"></div>
                <div class="orbit-ring orbit-ring-1"><span class="orbit-planet-dot"></span></div>
                <div class="orbit-ring orbit-ring-2"><span class="orbit-planet-dot"></span></div>
                <div class="orbit-ring orbit-ring-3"></div>
            </div>

            <div class="orbit-welcome-card">
                <div class="orbit-welcome-logo">✦</div>
                <div class="orbit-welcome-pill">WELCOME TO ORBIT</div>
                <h1>Your Study Universe, <span class="orbit-grad-text">Elevated</span></h1>
                <p>Organize your courses, lectures, daily missions, study files, and deep focus sessions in one sleek workspace.</p>

                <div class="orbit-welcome-perks">
                    <div class="orbit-perk-chip">📅 Smart Schedule</div>
                    <div class="orbit-perk-chip">⏱ Focus Timer</div>
                    <div class="orbit-perk-chip">📚 Study Library</div>
                </div>

                <button type="button" class="orbit-welcome-cta" id="orbitContinueToLogin">
                    Continue to Sign In →
                </button>
                <div class="orbit-welcome-subnote">Moving to sign in automatically in a moment...</div>
            </div>
        `;
        document.body.appendChild(welcomeScreen);

        // إنشاء شاشة تسجيل الدخول
        const loginScreen = document.createElement("div");
        loginScreen.className = "orbit-login-screen";
        loginScreen.id = "orbitLoginScreen";
        loginScreen.innerHTML = `
            <form class="orbit-login-card" id="orbitLoginForm">
                <div class="orbit-login-badge">✦ ORBIT WORKSPACE</div>
                <h1>Sign In to <span>ORBIT</span></h1>
                <p>Enter your details to access your courses, schedule, tasks, and focus timer.</p>

                <div class="orbit-login-field">
                    <label for="orbitLoginName">Full Name *</label>
                    <input id="orbitLoginName" type="text" maxlength="40" placeholder="e.g. Omar Hassan" required>
                </div>

                <div class="orbit-login-field">
                    <label for="orbitLoginEmail">Email (Optional)</label>
                    <input id="orbitLoginEmail" type="email" placeholder="you@example.com">
                </div>

                <button type="submit" class="orbit-login-submit">Enter Platform →</button>
                <button type="button" class="orbit-back-welcome-btn" id="orbitReplayWelcome">↺ Replay Welcome Screen</button>
            </form>
        `;
        document.body.appendChild(loginScreen);

        // نافذة تعديل الاسم بعد الدخول
        const nameModal = document.createElement("div");
        nameModal.className = "orbit-name-modal-bg";
        nameModal.id = "orbitNameModal";
        nameModal.innerHTML = `
            <div class="orbit-name-modal">
                <h2>✏️ Edit Your Name</h2>
                <p>Choose the name you want to see across ORBIT.</p>
                <input id="orbitUserNameInput" type="text" maxlength="40" placeholder="Enter your name...">
                <div class="orbit-name-actions">
                    <button type="button" class="orbit-name-cancel" id="orbitCancelName">Cancel</button>
                    <button type="button" class="orbit-name-save" id="orbitSaveName">Save Name</button>
                </div>
            </div>
        `;
        document.body.appendChild(nameModal);

        const nameInput = nameModal.querySelector("#orbitUserNameInput");
        const loginForm = loginScreen.querySelector("#orbitLoginForm");
        const loginNameInput = loginScreen.querySelector("#orbitLoginName");
        const loginEmailInput = loginScreen.querySelector("#orbitLoginEmail");
        const continueToLoginBtn = welcomeScreen.querySelector("#orbitContinueToLogin");
        const replayWelcomeBtn = loginScreen.querySelector("#orbitReplayWelcome");

        const explicitTargets = Array.from(
            document.querySelectorAll("[data-orbit-username], .orbit-username, .user-name, .profile-name")
        );

        let barDisplayEl = null;
        if (explicitTargets.length === 0) {
            const topbarEl = document.querySelector(".topbar");
            const mainEl = document.querySelector(".main");
            if (topbarEl || mainEl) {
                const userBar = document.createElement("div");
                userBar.className = "orbit-user-bar";
                userBar.innerHTML = `
                    <div class="orbit-user-greeting">
                        <span>👋 Welcome back,</span>
                        <span class="orbit-user-name-display" id="orbitBarUserName" title="Double-click to edit"></span>
                    </div>
                    <div class="orbit-user-actions">
                        <button type="button" class="orbit-edit-name-btn" id="orbitEditNameBtn">✏️ Edit Name</button>
                        <button type="button" class="orbit-logout-btn" id="orbitLogoutBtn">Sign Out</button>
                    </div>
                `;
                if (topbarEl) {
                    topbarEl.insertAdjacentElement("afterend", userBar);
                } else {
                    mainEl.prepend(userBar);
                }
                barDisplayEl = userBar.querySelector("#orbitBarUserName");
                barDisplayEl.addEventListener("dblclick", openNameModal);
                userBar.querySelector("#orbitEditNameBtn").addEventListener("click", openNameModal);
                userBar.querySelector("#orbitLogoutBtn").addEventListener("click", logoutUser);
            }
        }

        function applyUserNameToUI() {
            if (barDisplayEl) {
                barDisplayEl.textContent = currentUserName;
            }

            explicitTargets.forEach(el => {
                el.textContent = currentUserName;
                if (!el.dataset.orbitBound) {
                    el.dataset.orbitBound = "true";
                    el.style.cursor = "pointer";
                    el.title = "Click to edit your name";
                    el.addEventListener("click", openNameModal);
                }
            });

            const welcomeHeading = document.querySelector(".welcome h1, .welcome h2");
            if (welcomeHeading && /welcome/i.test(welcomeHeading.textContent)) {
                welcomeHeading.textContent = `Welcome back, ${currentUserName}`;
            }
        }

        function clearWelcomeTimer() {
            if (welcomeAutoTimer) {
                clearTimeout(welcomeAutoTimer);
                welcomeAutoTimer = null;
            }
        }

        function goToLoginFromWelcome() {
            clearWelcomeTimer();
            hasSeenWelcome = true;
            sessionStorage.setItem(ORBIT_WELCOMED_KEY, "true");
            syncGateVisibility();
        }

        function syncGateVisibility() {
            clearWelcomeTimer();
            const isAuthenticated = Boolean(orbitCurrentUser && orbitCurrentUser.name);

            if (isAuthenticated) {
                welcomeScreen.classList.remove("show");
                loginScreen.classList.remove("show");
                document.body.classList.remove("orbit-locked");
                applyUserNameToUI();
                return;
            }

            document.body.classList.add("orbit-locked");

            if (!hasSeenWelcome) {
                loginScreen.classList.remove("show");
                welcomeScreen.classList.add("show");
                welcomeAutoTimer = setTimeout(goToLoginFromWelcome, 3800);
            } else {
                welcomeScreen.classList.remove("show");
                loginScreen.classList.add("show");
                loginNameInput.value = currentUserName !== "Student" ? currentUserName : "";
                loginEmailInput.value = orbitCurrentUser?.email || "";
                setTimeout(() => loginNameInput.focus(), 50);
            }
        }

        function logoutUser() {
            orbitCurrentUser = null;
            hasSeenWelcome = true;
            sessionStorage.setItem(ORBIT_WELCOMED_KEY, "true");
            localStorage.removeItem(ORBIT_AUTH_KEY);
            syncGateVisibility();
        }

        function openNameModal() {
            nameModal.classList.add("show");
            nameInput.value = currentUserName;
            nameInput.focus();
            nameInput.select();
        }

        function closeNameModal() {
            nameModal.classList.remove("show");
        }

        function saveUserName() {
            const nextName = nameInput.value.trim();
            if (!nextName) {
                nameInput.focus();
                return;
            }
            currentUserName = nextName;
            localStorage.setItem(ORBIT_NAME_KEY, currentUserName);
            if (orbitCurrentUser) {
                orbitCurrentUser.name = currentUserName;
                localStorage.setItem(ORBIT_AUTH_KEY, JSON.stringify(orbitCurrentUser));
            }
            applyUserNameToUI();
            closeNameModal();
        }

        continueToLoginBtn.addEventListener("click", goToLoginFromWelcome);
        replayWelcomeBtn.addEventListener("click", () => {
            hasSeenWelcome = false;
            sessionStorage.removeItem(ORBIT_WELCOMED_KEY);
            syncGateVisibility();
        });

        loginForm.addEventListener("submit", event => {
            event.preventDefault();
            const enteredName = loginNameInput.value.trim();
            const enteredEmail = loginEmailInput.value.trim();
            if (!enteredName) {
                loginNameInput.focus();
                return;
            }

            currentUserName = enteredName;
            orbitCurrentUser = {
                name: enteredName,
                email: enteredEmail,
                loggedInAt: Date.now()
            };

            localStorage.setItem(ORBIT_NAME_KEY, currentUserName);
            localStorage.setItem(ORBIT_AUTH_KEY, JSON.stringify(orbitCurrentUser));
            syncGateVisibility();
        });

        nameModal.querySelector("#orbitSaveName").addEventListener("click", saveUserName);
        nameModal.querySelector("#orbitCancelName").addEventListener("click", closeNameModal);

        nameInput.addEventListener("keydown", event => {
            if (event.key === "Enter") saveUserName();
            if (event.key === "Escape") closeNameModal();
        });

        nameModal.addEventListener("click", event => {
            if (event.target === nameModal) closeNameModal();
        });

        syncGateVisibility();

        // ==================================
        // ORBIT - Premium Task Experience
        // ==================================

        const addTaskBtn = document.getElementById("addTaskBtn");
        const tasksSection = addTaskBtn?.closest(".panel");
        var tasks = JSON.parse(localStorage.getItem("orbitTasks") || "[]");

        const style = document.createElement("style");
        style.textContent = `
            .orbit-task-area {
                margin-top: 24px;
                color: #fff;
            }

            .orbit-progress-card {
                padding: 20px;
                margin-bottom: 18px;
                border: 1px solid rgba(110,150,255,.15);
                border-radius: 16px;
                background: linear-gradient(120deg,#172847,#202c4c);
            }

            .orbit-progress-top {
                display:flex;
                justify-content:space-between;
                gap:12px;
                margin-bottom:14px;
                font-size:14px;
            }

            .orbit-progress-top strong {
                color:#8caeff;
            }

            .orbit-progress-track {
                height:8px;
                border-radius:20px;
                background:#34415e;
                overflow:hidden;
            }

            .orbit-progress-fill {
                height:100%;
                width:0%;
                border-radius:20px;
                background:linear-gradient(90deg,#527cff,#54d6d0);
                transition:width .5s ease;
            }

            .orbit-task-card {
                display:flex;
                align-items:center;
                gap:12px;
                padding:15px;
                margin-bottom:10px;
                border:1px solid rgba(130,160,220,.12);
                border-radius:13px;
                background:#17243b;
                transition:transform .2s,border .2s;
                animation:orbitEnter .3s ease;
            }

            .orbit-task-card:hover {
                transform:translateY(-2px);
                border-color:#648cff;
            }

            .orbit-task-card input {
                width:18px;
                height:18px;
                accent-color:#668cff;
                cursor:pointer;
            }

            .orbit-task-name {
                flex:1;
                color:#edf2ff;
                font-size:14px;
                overflow-wrap:anywhere;
            }

            .orbit-task-card.completed .orbit-task-name {
                color:#8290aa;
                text-decoration:line-through;
            }

            .orbit-delete {
                border:0;
                background:transparent;
                color:#ff777f;
                font-size:21px;
                cursor:pointer;
                padding:4px 8px;
            }

            .orbit-empty {
                text-align:center;
                padding:30px 12px;
                color:#9aaac5;
                border:1px dashed #3a4967;
                border-radius:14px;
            }

            .orbit-modal-bg {
                position:fixed;
                inset:0;
                z-index:9999;
                display:none;
                align-items:center;
                justify-content:center;
                padding:20px;
                background:rgba(4,10,25,.78);
                backdrop-filter:blur(8px);
            }

            .orbit-modal-bg.show {
                display:flex;
            }

            .orbit-modal {
                width:100%;
                max-width:420px;
                padding:28px;
                border:1px solid #344a70;
                border-radius:20px;
                background:#111d34;
                color:white;
                box-shadow:0 20px 70px #0008;
                animation:orbitEnter .25s ease;
            }

            .orbit-modal h2 {
                margin:0 0 8px;
                font-size:23px;
            }

            .orbit-modal p {
                color:#9eacc5;
                font-size:13px;
                margin-bottom:22px;
            }

            .orbit-modal input {
                box-sizing:border-box;
                width:100%;
                padding:14px;
                border:1px solid #394c70;
                border-radius:11px;
                outline:none;
                background:#1b2a45;
                color:white;
                font-size:14px;
            }

            .orbit-modal input:focus {
                border-color:#7294ff;
            }

            .orbit-modal-actions {
                display:flex;
                gap:10px;
                margin-top:18px;
            }

            .orbit-modal-actions button {
                flex:1;
                padding:12px;
                border:0;
                border-radius:10px;
                cursor:pointer;
                font-weight:600;
            }

            .orbit-save {
                background:linear-gradient(100deg,#557cff,#687fff);
                color:white;
            }

            .orbit-cancel {
                background:#263651;
                color:#dce6ff;
            }

            .add-task-btn {
                border:0;
                border-radius:10px;
                padding:10px 16px;
                background:linear-gradient(110deg,#557cff,#657dff);
                color:white;
                font-weight:600;
                cursor:pointer;
                transition:.2s;
            }

            .add-task-btn:hover {
                transform:translateY(-2px);
                box-shadow:0 7px 22px #557cff55;
            }

            @keyframes orbitEnter {
                from {opacity:0;transform:translateY(8px)}
                to {opacity:1;transform:translateY(0)}
            }
        `;
        document.head.appendChild(style);

        const modal = document.createElement("div");
        modal.className = "orbit-modal-bg";
        modal.innerHTML = `
            <div class="orbit-modal">
                <h2>✨ New mission</h2>
                <p>Small steps today. Big achievements tomorrow.</p>
                <input id="orbitTaskInput" type="text"
                    placeholder="What do you want to accomplish?">
                <div class="orbit-modal-actions">
                    <button class="orbit-cancel" id="orbitCancel">Cancel</button>
                    <button class="orbit-save" id="orbitSave">Add mission</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const input = modal.querySelector("#orbitTaskInput");

        function saveTasks() {
            localStorage.setItem("orbitTasks", JSON.stringify(tasks));
        }

        function renderTasks() {
            const list = document.getElementById("orbitTasksList");
            if (!list) return;

            const done = tasks.filter(task => task.completed).length;
            const total = tasks.length;
            const percent = total ? Math.round(done / total * 100) : 0;

            document.getElementById("orbitProgressText").textContent = percent + "% completed";
            document.getElementById("orbitProgressFill").style.width = percent + "%";
            document.getElementById("orbitDone").textContent = done + " completed";
            document.getElementById("orbitRemaining").textContent = (total - done) + " remaining";

            list.innerHTML = "";

            if (total === 0) {
                list.innerHTML = `
                    <div class="orbit-empty">
                        <div style="font-size:30px;margin-bottom:10px">🌟</div>
                        <strong>Your next achievement starts here</strong>
                        <p>Add your first mission and make today count!</p>
                    </div>
                `;
                return;
            }

            tasks.forEach((task, index) => {
                const card = document.createElement("div");
                card.className = "orbit-task-card" + (task.completed ? " completed" : "");

                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.checked = task.completed;

                const name = document.createElement("span");
                name.className = "orbit-task-name";
                name.textContent = task.name;

                const remove = document.createElement("button");
                remove.className = "orbit-delete";
                remove.textContent = "×";
                remove.title = "Delete task";

                checkbox.addEventListener("change", () => {
                    tasks[index].completed = checkbox.checked;
                    saveTasks();
                    renderTasks();
                    if (typeof renderOrbitTasksPage === "function") renderOrbitTasksPage();
                });

                remove.addEventListener("click", () => {
                    tasks.splice(index, 1);
                    saveTasks();
                    renderTasks();
                    if (typeof renderOrbitTasksPage === "function") renderOrbitTasksPage();
                });

                card.append(checkbox, name, remove);
                list.appendChild(card);
            });
        }

        window.openModal = function() {
            modal.classList.add("show");
            input.value = "";
            input.focus();
        };

        function closeModal() {
            modal.classList.remove("show");
        }

        function addTask() {
            const name = input.value.trim();
            if (!name) {
                input.focus();
                return;
            }
            tasks.push({ name, completed: false });
            saveTasks();
            renderTasks();
            if (typeof renderOrbitTasksPage === "function") renderOrbitTasksPage();
            closeModal();
        }

        if (addTaskBtn && tasksSection) {
            const oldContainer = document.getElementById("orbitTasksList");
            if (oldContainer) oldContainer.remove();

            const area = document.createElement("div");
            area.className = "orbit-task-area";
            area.innerHTML = `
                <div class="orbit-progress-card">
                    <div class="orbit-progress-top">
                        <span>🚀 Your productivity</span>
                        <strong id="orbitProgressText">0% completed</strong>
                    </div>
                    <div class="orbit-progress-track">
                        <div class="orbit-progress-fill" id="orbitProgressFill"></div>
                    </div>
                    <div class="orbit-progress-top" style="margin:14px 0 0">
                        <span id="orbitDone">0 completed</span>
                        <span id="orbitRemaining">0 remaining</span>
                    </div>
                </div>
                <div id="orbitTasksList"></div>
            `;
            tasksSection.appendChild(area);
            addTaskBtn.addEventListener("click", window.openModal);
            renderTasks();
        }

        modal.querySelector("#orbitSave").addEventListener("click", addTask);
        modal.querySelector("#orbitCancel").addEventListener("click", closeModal);

        input.addEventListener("keydown", event => {
            if (event.key === "Enter") addTask();
            if (event.key === "Escape") closeModal();
        });

        modal.addEventListener("click", event => {
            if (event.target === modal) closeModal();
        });

        // ==================================
        // ORBIT - Active Sidebar Navigation
        // ==================================

        const navLinks = document.querySelectorAll(".sidebar nav a");
        const breadcrumb = document.querySelector(".breadcrumb span");

        navLinks.forEach(link => {
            link.addEventListener("click", function(event) {
                event.preventDefault();
                navLinks.forEach(item => item.classList.remove("active"));
                this.classList.add("active");
                if (breadcrumb) {
                    breadcrumb.textContent = this.textContent.trim();
                }
            });
        });

        /* ==================================
           ORBIT - My Courses Page
        ================================== */

        const orbitTopbar = document.querySelector(".topbar");

        const dashboardSections = [
            document.querySelector(".welcome"),
            document.querySelector(".stats"),
            document.querySelector(".content-grid"),
            document.querySelector(".focus-card"),
            document.querySelector("footer")
        ];

        const coursesPage = document.createElement("section");
        coursesPage.id = "orbitCoursesPage";
        coursesPage.style.display = "none";

        coursesPage.innerHTML = `
            <div class="courses-heading">
                <div>
                    <p class="eyebrow">YOUR LEARNING SPACE</p>
                    <h1>My Courses <span>✦</span></h1>
                    <p>Track your learning journey and keep making progress.</p>
                </div>
                <button id="orbitAddCourse">+ Add Course</button>
            </div>

            <div class="courses-summary">
                <div>
                    <strong id="orbitCourseCount">3</strong>
                    <span>Total Courses</span>
                </div>
                <div>
                    <strong id="orbitCourseAvg">60%</strong>
                    <span>Average Progress</span>
                </div>
                <div>
                    <strong>12</strong>
                    <span>Lessons Completed</span>
                </div>
            </div>

            <div class="courses-grid" id="orbitCoursesGrid"></div>
        `;

        if (orbitTopbar) {
            orbitTopbar.insertAdjacentElement("afterend", coursesPage);
        }

        const orbitCourses = [
            { name: "Programming Fundamentals", category: "Computer Science", progress: 75, icon: "⌘" },
            { name: "Mathematics", category: "Mathematics", progress: 45, icon: "∑" },
            { name: "Computer Fundamentals", category: "Computer Science", progress: 60, icon: "▤" }
        ];

        const coursesGrid = document.getElementById("orbitCoursesGrid");

        function renderOrbitCourses() {
            if (!coursesGrid) return;
            coursesGrid.innerHTML = "";

            document.getElementById("orbitCourseCount").textContent = orbitCourses.length;
            const avg = orbitCourses.length
                ? Math.round(orbitCourses.reduce((sum, c) => sum + c.progress, 0) / orbitCourses.length)
                : 0;
            document.getElementById("orbitCourseAvg").textContent = avg + "%";

            orbitCourses.forEach(course => {
                const card = document.createElement("div");
                card.className = "orbit-course-card";

                const icon = document.createElement("div");
                icon.className = "orbit-course-icon";
                icon.textContent = course.icon;

                const category = document.createElement("span");
                category.className = "orbit-course-category";
                category.textContent = course.category;

                const name = document.createElement("h3");
                name.textContent = course.name;

                const progressInfo = document.createElement("div");
                progressInfo.className = "orbit-course-progress-info";

                const progressLabel = document.createElement("span");
                progressLabel.textContent = "Your progress";

                const progressValue = document.createElement("strong");
                progressValue.textContent = course.progress + "%";

                progressInfo.append(progressLabel, progressValue);

                const track = document.createElement("div");
                track.className = "orbit-course-track";

                const fill = document.createElement("div");
                fill.className = "orbit-course-fill";
                fill.style.width = course.progress + "%";

                track.appendChild(fill);
                card.append(icon, category, name, progressInfo, track);
                coursesGrid.appendChild(card);
            });
        }

        renderOrbitCourses();

        document.getElementById("orbitAddCourse")?.addEventListener("click", () => {
            const name = prompt("Enter your course name:");
            if (!name || !name.trim()) return;
            orbitCourses.push({
                name: name.trim(),
                category: "New Course",
                progress: 0,
                icon: "✦"
            });
            renderOrbitCourses();
        });

        const courseStyle = document.createElement("style");
        courseStyle.textContent = `
            .courses-heading {
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:20px;
                margin:35px 0 25px;
                color:white;
            }

            .courses-heading h1 {
                font-size:32px;
                margin:10px 0;
            }

            .courses-heading h1 span {
                color:#7195ff;
            }

            .courses-heading p:not(.eyebrow) {
                color:#9aaac5;
            }

            #orbitAddCourse {
                border:0;
                padding:13px 20px;
                border-radius:11px;
                background:linear-gradient(110deg,#557cff,#657dff);
                color:white;
                font-weight:600;
                cursor:pointer;
                transition:.3s;
            }

            #orbitAddCourse:hover {
                transform:translateY(-3px);
                box-shadow:0 8px 25px #557cff55;
            }

            .courses-summary {
                display:grid;
                grid-template-columns:repeat(3,1fr);
                gap:18px;
                margin-bottom:25px;
            }

            .courses-summary div {
                padding:22px;
                border:1px solid rgba(130,160,220,.14);
                border-radius:15px;
                background:#17243b;
                display:flex;
                flex-direction:column;
                gap:8px;
            }

            .courses-summary strong {
                color:#85a3ff;
                font-size:27px;
            }

            .courses-summary span {
                color:#9aaac5;
                font-size:13px;
            }

            .courses-grid {
                display:grid;
                grid-template-columns:repeat(auto-fit,minmax(230px,1fr));
                gap:20px;
            }

            .orbit-course-card {
                padding:23px;
                border:1px solid rgba(130,160,220,.14);
                border-radius:17px;
                background:linear-gradient(145deg,#192944,#111d32);
                color:white;
                transition:.3s ease;
                animation:orbitCourseEnter .4s ease;
            }

            .orbit-course-card:hover {
                transform:translateY(-6px);
                border-color:#648cff;
                box-shadow:0 12px 30px #0003;
            }

            .orbit-course-icon {
                width:48px;
                height:48px;
                display:grid;
                place-items:center;
                border-radius:13px;
                background:#557cff22;
                color:#8ba7ff;
                font-size:25px;
                margin-bottom:20px;
            }

            .orbit-course-category {
                color:#8ba7ff;
                font-size:11px;
                text-transform:uppercase;
                letter-spacing:1px;
            }

            .orbit-course-card h3 {
                font-size:17px;
                margin:10px 0 25px;
            }

            .orbit-course-progress-info {
                display:flex;
                justify-content:space-between;
                color:#aab7cf;
                font-size:12px;
                margin-bottom:10px;
            }

            .orbit-course-progress-info strong {
                color:#8ba7ff;
            }

            .orbit-course-track {
                height:7px;
                background:#34415e;
                border-radius:20px;
                overflow:hidden;
            }

            .orbit-course-fill {
                height:100%;
                background:linear-gradient(90deg,#557cff,#54d6d0);
                border-radius:20px;
                transition:width .6s ease;
            }

            .orbit-page-enter {
                animation:orbitCourseEnter .4s ease;
            }

            @keyframes orbitCourseEnter {
                from { opacity:0; transform:translateY(15px); }
                to { opacity:1; transform:translateY(0); }
            }

            @media(max-width:650px) {
                .courses-heading {
                    align-items:flex-start;
                    flex-direction:column;
                }

                .courses-summary {
                    grid-template-columns:1fr;
                }
            }
        `;
        document.head.appendChild(courseStyle);

        // ==================================
        // ORBIT - Premium Schedule System
        // ==================================

        const schedulePage = document.createElement("section");
        schedulePage.id = "schedulePage";
        schedulePage.style.display = "none";

        const scheduleStyle = document.createElement("style");
        scheduleStyle.textContent = `
        .schedule-container {
            padding: 28px 0;
            animation: orbitCourseEnter .4s ease;
        }

        .schedule-heading {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            margin-bottom: 25px;
            flex-wrap: wrap;
        }

        .schedule-heading h2 {
            font-size: 26px;
            margin: 0 0 8px;
        }

        .schedule-heading p {
            color: #929db8;
            margin: 0;
        }

        .schedule-add-btn {
            background: linear-gradient(135deg,#557cff,#795cff);
            color: white;
            border: none;
            padding: 13px 20px;
            border-radius: 12px;
            cursor: pointer;
            font-weight: 600;
            transition: .3s;
        }

        .schedule-add-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 25px #557cff55;
        }

        .schedule-days {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin-bottom: 22px;
        }

        .schedule-day {
            padding: 10px 17px;
            border-radius: 10px;
            background: #171f35;
            color: #aab5d0;
            border: 1px solid #29334d;
            cursor: pointer;
            transition: .25s;
        }

        .schedule-day.active {
            background: #557cff;
            color: white;
            border-color: #557cff;
        }

        .schedule-list {
            display: grid;
            gap: 14px;
        }

        .lecture-card {
            background: #171f35;
            border: 1px solid #29334d;
            border-left: 4px solid #648cff;
            padding: 20px;
            border-radius: 14px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            transition: .3s;
        }

        .lecture-card:hover {
            transform: translateY(-3px);
            border-color: #648cff;
        }

        .lecture-card h3 {
            margin: 0 0 9px;
            color: #fff;
        }

        .lecture-info {
            color: #9ba8c5;
            font-size: 13px;
        }

        .lecture-delete {
            background: #ff526322;
            color: #ff7180;
            border: none;
            padding: 9px 12px;
            border-radius: 9px;
            cursor: pointer;
        }

        .schedule-empty {
            padding: 40px 20px;
            text-align: center;
            color: #929db8;
            background: #171f35;
            border-radius: 14px;
        }

        .schedule-modal {
            position: fixed;
            inset: 0;
            background: #080d1dcc;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            padding: 20px;
        }

        .schedule-modal-box {
            background: #171f35;
            border: 1px solid #354263;
            border-radius: 18px;
            padding: 25px;
            width: 100%;
            max-width: 420px;
        }

        .schedule-modal-box h2 {
            color: white;
            margin-top: 0;
        }

        .schedule-modal-box input,
        .schedule-modal-box select {
            width: 100%;
            box-sizing: border-box;
            padding: 12px;
            margin: 7px 0 15px;
            border-radius: 9px;
            border: 1px solid #354263;
            background: #10182c;
            color: white;
        }

        .schedule-modal-box label {
            color: #aab5d0;
            font-size: 13px;
        }

        .schedule-modal-actions {
            display: flex;
            gap: 10px;
        }

        .schedule-modal-actions button {
            flex: 1;
            padding: 12px;
            border: none;
            border-radius: 9px;
            cursor: pointer;
        }

        @media(max-width:600px) {
            .lecture-card {
                align-items: flex-start;
            }
        }
        `;
        document.head.appendChild(scheduleStyle);

        if (orbitTopbar) {
            orbitTopbar.insertAdjacentElement("afterend", schedulePage);
        }

        let orbitLectures = JSON.parse(localStorage.getItem("orbitLectures") || "[]");
        let selectedScheduleDay = "Monday";

        const scheduleWeek = [
            "Saturday", "Sunday", "Monday", "Tuesday",
            "Wednesday", "Thursday"
        ];

        schedulePage.innerHTML = `
        <div class="schedule-container">
            <div class="schedule-heading">
                <div>
                    <h2>My Weekly Schedule 📅</h2>
                    <p>Organize your lectures and stay ahead.</p>
                </div>
                <button class="schedule-add-btn" id="scheduleAddBtn">
                    + Add Lecture
                </button>
            </div>

            <div class="schedule-days" id="scheduleDays"></div>
            <div class="schedule-list" id="scheduleList"></div>
        </div>
        `;

        function escapeScheduleText(value) {
            return String(value).replace(/[&<>"']/g, char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]);
        }

        function renderSchedule() {
            const daysContainer = document.getElementById("scheduleDays");
            const listContainer = document.getElementById("scheduleList");
            if (!daysContainer || !listContainer) return;

            daysContainer.innerHTML = scheduleWeek.map(day => `
                <button class="schedule-day ${day === selectedScheduleDay ? "active" : ""}"
                    data-day="${day}">
                    ${day}
                </button>
            `).join("");

            const dayLectures = orbitLectures
                .filter(lecture => lecture.day === selectedScheduleDay)
                .sort((a, b) => a.time.localeCompare(b.time));

            if (dayLectures.length === 0) {
                listContainer.innerHTML = `
                    <div class="schedule-empty">
                        <div style="font-size:35px;margin-bottom:10px">📚</div>
                        <h3>No lectures yet</h3>
                        <p>Your schedule is clear for this day.</p>
                    </div>
                `;
                return;
            }

            listContainer.innerHTML = dayLectures.map(lecture => `
                <div class="lecture-card">
                    <div>
                        <h3>${escapeScheduleText(lecture.name)}</h3>
                        <div class="lecture-info">
                            🕒 ${escapeScheduleText(lecture.time)}
                            &nbsp; | &nbsp;
                            📍 ${escapeScheduleText(lecture.place || "Not specified")}
                        </div>
                        <div class="lecture-info" style="margin-top:7px">
                            👨‍🏫 ${escapeScheduleText(lecture.doctor || "Not specified")}
                        </div>
                    </div>
                    <button class="lecture-delete" data-delete="${lecture.id}">
                        Delete
                    </button>
                </div>
            `).join("");
        }

        document.getElementById("scheduleDays")?.addEventListener("click", event => {
            const button = event.target.closest("[data-day]");
            if (!button) return;
            selectedScheduleDay = button.dataset.day;
            renderSchedule();
        });

        document.getElementById("scheduleList")?.addEventListener("click", event => {
            const button = event.target.closest("[data-delete]");
            if (!button) return;
            orbitLectures = orbitLectures.filter(
                lecture => String(lecture.id) !== button.dataset.delete
            );
            localStorage.setItem("orbitLectures", JSON.stringify(orbitLectures));
            renderSchedule();
        });

        document.getElementById("scheduleAddBtn")?.addEventListener("click", () => {
            const modalBox = document.createElement("div");
            modalBox.className = "schedule-modal";

            modalBox.innerHTML = `
                <div class="schedule-modal-box">
                    <h2>New Lecture ✨</h2>

                    <label>Subject Name</label>
                    <input id="lectureName" placeholder="e.g. Programming">

                    <label>Doctor Name</label>
                    <input id="lectureDoctor" placeholder="Doctor name">

                    <label>Day</label>
                    <select id="lectureDay">
                        ${scheduleWeek.map(day => `
                            <option value="${day}" ${day === selectedScheduleDay ? "selected" : ""}>
                                ${day}
                            </option>
                        `).join("")}
                    </select>

                    <label>Time</label>
                    <input id="lectureTime" type="time">

                    <label>Location</label>
                    <input id="lecturePlace" placeholder="e.g. Room 204">

                    <div class="schedule-modal-actions">
                        <button id="saveLecture" style="background:#557cff;color:white">
                            Save Lecture
                        </button>
                        <button id="cancelLecture" style="background:#29334d;color:white">
                            Cancel
                        </button>
                    </div>
                </div>
            `;

            document.body.appendChild(modalBox);
            modalBox.querySelector("#cancelLecture").onclick = () => modalBox.remove();

            modalBox.querySelector("#saveLecture").onclick = () => {
                const name = modalBox.querySelector("#lectureName").value.trim();
                const time = modalBox.querySelector("#lectureTime").value;

                if (!name || !time) {
                    alert("Please enter the subject name and time.");
                    return;
                }

                const chosenDay = modalBox.querySelector("#lectureDay").value;

                orbitLectures.push({
                    id: Date.now(),
                    name,
                    doctor: modalBox.querySelector("#lectureDoctor").value.trim(),
                    day: chosenDay,
                    time,
                    place: modalBox.querySelector("#lecturePlace").value.trim()
                });

                localStorage.setItem("orbitLectures", JSON.stringify(orbitLectures));
                selectedScheduleDay = chosenDay;
                modalBox.remove();
                renderSchedule();
            };
        });

        renderSchedule();

        // ==================================
        // ORBIT - Premium Tasks Page
        // ==================================

        const orbitTasksPage = document.createElement("section");
        orbitTasksPage.id = "orbitTasksPage";
        orbitTasksPage.style.display = "none";

        orbitTasksPage.innerHTML = `
            <div class="orbit-tasks-heading">
                <div>
                    <span>YOUR PRODUCTIVITY SPACE</span>
                    <h1>My Tasks <b>✦</b></h1>
                    <p>Every small step takes you closer to your goals.</p>
                </div>
            </div>

            <div class="orbit-tasks-overview">
                <div class="orbit-task-stat">
                    <span>Total Missions</span>
                    <strong id="tasksTotal">0</strong>
                </div>
                <div class="orbit-task-stat">
                    <span>Completed</span>
                    <strong id="tasksCompleted">0</strong>
                </div>
                <div class="orbit-task-stat">
                    <span>Remaining</span>
                    <strong id="tasksRemaining">0</strong>
                </div>
            </div>

            <div class="orbit-tasks-main">
                <div class="orbit-tasks-main-header">
                    <div>
                        <h2>All Missions</h2>
                        <p>Your personal productivity tracker</p>
                    </div>
                    <button id="tasksAddNew">+ New Task</button>
                </div>

                <div id="orbitAllTasks"></div>
            </div>
        `;

        if (orbitTopbar) {
            orbitTopbar.insertAdjacentElement("afterend", orbitTasksPage);
        }

        const orbitTasksPageStyle = document.createElement("style");
        orbitTasksPageStyle.textContent = `
            .orbit-tasks-heading {
                margin: 35px 0 25px;
                color: white;
            }

            .orbit-tasks-heading span {
                color: #829fff;
                font-size: 11px;
                letter-spacing: 2px;
            }

            .orbit-tasks-heading h1 {
                font-size: 32px;
                margin: 10px 0;
            }

            .orbit-tasks-heading h1 b {
                color: #829fff;
            }

            .orbit-tasks-heading p,
            .orbit-tasks-main-header p {
                color: #9aaac5;
                font-size: 13px;
            }

            .orbit-tasks-overview {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 16px;
                margin-bottom: 25px;
            }

            .orbit-task-stat {
                padding: 22px;
                border: 1px solid #293b5c;
                border-radius: 15px;
                background: linear-gradient(140deg, #192944, #111d32);
                display: flex;
                flex-direction: column;
                gap: 12px;
            }

            .orbit-task-stat span {
                color: #9aaac5;
                font-size: 13px;
            }

            .orbit-task-stat strong {
                color: #8caaff;
                font-size: 28px;
            }

            .orbit-tasks-main {
                padding: 24px;
                border: 1px solid #293b5c;
                border-radius: 17px;
                background: #14223a;
            }

            .orbit-tasks-main-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 15px;
                margin-bottom: 22px;
            }

            .orbit-tasks-main-header h2 {
                color: white;
                margin: 0;
                font-size: 20px;
            }

            #tasksAddNew {
                border: 0;
                border-radius: 10px;
                padding: 11px 17px;
                background: linear-gradient(110deg, #557cff, #657dff);
                color: white;
                font-weight: 600;
                cursor: pointer;
            }

            .orbit-all-task {
                display: flex;
                align-items: center;
                gap: 13px;
                padding: 16px;
                margin-bottom: 10px;
                border: 1px solid #293b5c;
                border-radius: 12px;
                background: #192944;
                animation: orbitCourseEnter .3s ease;
            }

            .orbit-all-task input {
                width: 18px;
                height: 18px;
                accent-color: #648cff;
                cursor: pointer;
            }

            .orbit-all-task-name {
                flex: 1;
                color: #edf2ff;
                font-size: 14px;
                overflow-wrap: anywhere;
            }

            .orbit-all-task.done .orbit-all-task-name {
                text-decoration: line-through;
                color: #8492ad;
            }

            .orbit-all-task button {
                border: 0;
                background: transparent;
                color: #ff777f;
                font-size: 20px;
                cursor: pointer;
            }

            .orbit-all-empty {
                padding: 35px 15px;
                text-align: center;
                color: #9aaac5;
                border: 1px dashed #3a4967;
                border-radius: 13px;
            }

            @media(max-width:650px) {
                .orbit-tasks-overview {
                    grid-template-columns: 1fr;
                }

                .orbit-tasks-main-header {
                    align-items: flex-start;
                    flex-direction: column;
                }
            }
        `;
        document.head.appendChild(orbitTasksPageStyle);

        function renderOrbitTasksPage() {
            const list = document.getElementById("orbitAllTasks");
            if (!list) return;

            const total = tasks.length;
            const completed = tasks.filter(task => task.completed).length;

            document.getElementById("tasksTotal").textContent = total;
            document.getElementById("tasksCompleted").textContent = completed;
            document.getElementById("tasksRemaining").textContent = total - completed;

            list.innerHTML = "";

            if (total === 0) {
                list.innerHTML = `
                    <div class="orbit-all-empty">
                        <div style="font-size:30px">🌟</div>
                        <h3>No missions yet</h3>
                        <p>Add your first task and start making progress!</p>
                    </div>
                `;
                return;
            }

            tasks.forEach((task, index) => {
                const card = document.createElement("div");
                card.className = "orbit-all-task" + (task.completed ? " done" : "");

                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.checked = task.completed;

                const name = document.createElement("span");
                name.className = "orbit-all-task-name";
                name.textContent = task.name;

                const remove = document.createElement("button");
                remove.textContent = "×";
                remove.title = "Delete task";

                checkbox.addEventListener("change", () => {
                    tasks[index].completed = checkbox.checked;
                    localStorage.setItem("orbitTasks", JSON.stringify(tasks));
                    renderOrbitTasksPage();
                    if (typeof renderTasks === "function") renderTasks();
                });

                remove.addEventListener("click", () => {
                    tasks.splice(index, 1);
                    localStorage.setItem("orbitTasks", JSON.stringify(tasks));
                    renderOrbitTasksPage();
                    if (typeof renderTasks === "function") renderTasks();
                });

                card.append(checkbox, name, remove);
                list.appendChild(card);
            });
        }

        document.getElementById("tasksAddNew")?.addEventListener("click", () => {
            if (typeof window.openModal === "function") window.openModal();
        });

        renderOrbitTasksPage();

        // ==================================
        // ORBIT - Focus Timer
        // ==================================

        const focusPage = document.createElement("section");
        focusPage.id = "orbitFocusPage";
        focusPage.style.display = "none";

        focusPage.innerHTML = `
            <div class="focus-heading">
                <span>YOUR DEEP WORK SPACE</span>
                <h1>Focus Timer <b>✦</b></h1>
                <p>Stay focused. Make every minute count.</p>
            </div>

            <div class="focus-timer-card">
                <div class="focus-mode">
                    <button class="active" id="focusMode">Focus</button>
                    <button id="breakMode">Short Break</button>
                </div>

                <div class="focus-circle">
                    <div class="focus-circle-inner">
                        <span id="focusStatus">READY TO FOCUS</span>
                        <strong id="focusTime">25:00</strong>
                        <small id="focusSession">Session 1</small>
                    </div>
                </div>

                <div class="focus-controls">
                    <button id="focusStart">▶ Start</button>
                    <button id="focusReset">↻ Reset</button>
                </div>
            </div>

            <div class="focus-stats">
                <div>
                    <span>Completed Sessions</span>
                    <strong id="focusCompleted">0</strong>
                </div>
                <div>
                    <span>Total Focus Minutes</span>
                    <strong id="focusMinutes">0</strong>
                </div>
            </div>
        `;

        if (orbitTopbar) {
            orbitTopbar.insertAdjacentElement("afterend", focusPage);
        }

        const focusStyle = document.createElement("style");
        focusStyle.textContent = `
            .focus-heading {
                margin: 35px 0 25px;
                color: white;
            }

            .focus-heading > span {
                color: #829fff;
                font-size: 11px;
                letter-spacing: 2px;
            }

            .focus-heading h1 {
                font-size: 32px;
                margin: 10px 0;
            }

            .focus-heading h1 b {
                color: #829fff;
            }

            .focus-heading p {
                color: #9aaac5;
                font-size: 13px;
            }

            .focus-timer-card {
                max-width: 650px;
                margin: 30px auto;
                padding: 35px 20px;
                border: 1px solid #293b5c;
                border-radius: 22px;
                background: linear-gradient(145deg,#192944,#111d32);
                text-align: center;
            }

            .focus-mode {
                display: flex;
                justify-content: center;
                gap: 10px;
                margin-bottom: 30px;
            }

            .focus-mode button {
                padding: 10px 18px;
                border: 1px solid #344563;
                border-radius: 10px;
                background: #192944;
                color: #aab7cf;
                cursor: pointer;
            }

            .focus-mode button.active {
                background: #557cff;
                color: white;
                border-color: #557cff;
            }

            .focus-circle {
                width: 260px;
                height: 260px;
                max-width: 80vw;
                max-height: 80vw;
                margin: 0 auto 30px;
                border-radius: 50%;
                padding: 9px;
                background: conic-gradient(#648cff 0deg,#54d6d0 270deg,#293b5c 270deg);
                box-shadow: 0 0 35px #557cff25;
                display: grid;
                place-items: center;
            }

            .focus-circle-inner {
                width: 100%;
                height: 100%;
                border-radius: 50%;
                background: #111d32;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
            }

            #focusStatus {
                color: #829fff;
                font-size: 10px;
                letter-spacing: 2px;
            }

            #focusTime {
                color: white;
                font-size: 52px;
                margin: 10px 0;
                font-variant-numeric: tabular-nums;
            }

            #focusSession {
                color: #9aaac5;
                font-size: 12px;
            }

            .focus-controls {
                display: flex;
                justify-content: center;
                gap: 12px;
            }

            .focus-controls button {
                padding: 13px 25px;
                border: 0;
                border-radius: 11px;
                cursor: pointer;
                font-weight: 600;
            }

            #focusStart {
                background: linear-gradient(110deg,#557cff,#657dff);
                color: white;
            }

            #focusReset {
                background: #293b5c;
                color: white;
            }

            .focus-stats {
                display: grid;
                grid-template-columns: repeat(2,1fr);
                gap: 16px;
                max-width: 650px;
                margin: 0 auto;
            }

            .focus-stats div {
                padding: 22px;
                border: 1px solid #293b5c;
                border-radius: 15px;
                background: #17243b;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }

            .focus-stats span {
                color: #9aaac5;
                font-size: 12px;
            }

            .focus-stats strong {
                color: #85a3ff;
                font-size: 27px;
            }

            @media(max-width:600px) {
                .focus-stats {
                    grid-template-columns: 1fr;
                }
            }
        `;
        document.head.appendChild(focusStyle);

        let focusModeType = "focus";
        let focusSeconds = 25 * 60;
        let focusInterval = null;

        let focusCompletedSessions = Number(localStorage.getItem("orbitFocusSessions") || 0);
        let focusTotalMinutes = Number(localStorage.getItem("orbitFocusMinutes") || 0);

        function updateFocusDisplay() {
            const timeEl = document.getElementById("focusTime");
            if (!timeEl) return;

            const minutes = Math.floor(focusSeconds / 60);
            const seconds = focusSeconds % 60;

            timeEl.textContent =
                String(minutes).padStart(2, "0") + ":" +
                String(seconds).padStart(2, "0");

            document.getElementById("focusStatus").textContent =
                focusModeType === "focus" ? "TIME TO FOCUS" : "TAKE A BREAK";

            document.getElementById("focusCompleted").textContent = focusCompletedSessions;
            document.getElementById("focusMinutes").textContent = focusTotalMinutes;
            document.getElementById("focusSession").textContent = "Session " + (focusCompletedSessions + 1);
        }

        function stopFocusTimer() {
            clearInterval(focusInterval);
            focusInterval = null;
            const startBtn = document.getElementById("focusStart");
            if (startBtn) startBtn.textContent = "▶ Start";
        }

        function startFocusTimer() {
            if (focusInterval) {
                stopFocusTimer();
                return;
            }

            document.getElementById("focusStart").textContent = "Ⅱ Pause";

            focusInterval = setInterval(() => {
                if (focusSeconds > 0) {
                    focusSeconds--;
                    updateFocusDisplay();
                    return;
                }

                stopFocusTimer();

                if (focusModeType === "focus") {
                    focusCompletedSessions++;
                    focusTotalMinutes += 25;
                    localStorage.setItem("orbitFocusSessions", focusCompletedSessions);
                    localStorage.setItem("orbitFocusMinutes", focusTotalMinutes);
                    alert("Great work! Time for a short break 🚀");
                    setFocusMode("break");
                } else {
                    alert("Break is over! Ready to focus? 💪");
                    setFocusMode("focus");
                }
            }, 1000);
        }

        function setFocusMode(mode) {
            stopFocusTimer();
            focusModeType = mode;
            focusSeconds = mode === "focus" ? 25 * 60 : 5 * 60;
            document.getElementById("focusMode")?.classList.toggle("active", mode === "focus");
            document.getElementById("breakMode")?.classList.toggle("active", mode === "break");
            updateFocusDisplay();
        }

        document.getElementById("focusStart")?.addEventListener("click", startFocusTimer);
        document.getElementById("focusReset")?.addEventListener("click", () => {
            stopFocusTimer();
            focusSeconds = focusModeType === "focus" ? 25 * 60 : 5 * 60;
            updateFocusDisplay();
        });
        document.getElementById("focusMode")?.addEventListener("click", () => setFocusMode("focus"));
        document.getElementById("breakMode")?.addEventListener("click", () => setFocusMode("break"));

        updateFocusDisplay();

        // ==================================
        // ORBIT - Study Materials Library
        // ==================================

        const orbitMaterialsPage = document.createElement("section");
        orbitMaterialsPage.id = "orbitMaterialsPage";
        orbitMaterialsPage.style.display = "none";

        orbitMaterialsPage.innerHTML = `
            <div class="materials-heading">
                <span>YOUR KNOWLEDGE SPACE</span>
                <h1>Study Library <span>✦</span></h1>
                <p>Keep all your university materials organized in one place.</p>
            </div>

            <div class="materials-welcome">
                <div>
                    <span>YOUR PERSONAL LIBRARY</span>
                    <h2>Everything you need to study.</h2>
                    <p>Organize your lectures, notes and resources.</p>
                </div>
                <div class="materials-big-icon">📚</div>
            </div>

            <div class="materials-toolbar">
                <input id="materialsSearch"
                    type="text"
                    placeholder="Search your materials...">

                <label class="materials-add-btn" for="materialsUpload">
                    + Add Material
                </label>

                <input id="materialsUpload"
                    type="file"
                    accept=".pdf,image/*"
                    multiple
                    hidden>
            </div>

            <div class="materials-stats">
                <div>
                    <span>Total Materials</span>
                    <strong id="materialsCount">0</strong>
                </div>
                <div>
                    <span>PDF Documents</span>
                    <strong id="materialsPDFCount">0</strong>
                </div>
                <div>
                    <span>Images</span>
                    <strong id="materialsImageCount">0</strong>
                </div>
            </div>

            <div class="materials-library">
                <div class="materials-library-title">
                    <h2>My Materials</h2>
                    <span>YOUR COLLECTION</span>
                </div>

                <div id="materialsList" class="materials-list">
                    <div class="materials-empty">
                        <div>📂</div>
                        <h3>Your library is waiting</h3>
                        <p>Start by adding your first lecture or study file.</p>
                    </div>
                </div>
            </div>
        `;

        if (orbitTopbar) {
            orbitTopbar.after(orbitMaterialsPage);
        }

        const materialsStyle = document.createElement("style");
        materialsStyle.textContent = `
            .materials-heading {
                margin: 35px 0 25px;
                color: white;
            }

            .materials-heading > span {
                color: #829fff;
                font-size: 11px;
                letter-spacing: 2px;
            }

            .materials-heading h1 {
                font-size: 32px;
                margin: 10px 0;
            }

            .materials-heading h1 span {
                color: #829fff;
            }

            .materials-heading p {
                color: #9aaac5;
                font-size: 13px;
            }

            .materials-welcome {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 20px;
                padding: 24px;
                border: 1px solid #293b5c;
                border-radius: 17px;
                background: linear-gradient(135deg, #192944, #111d32);
                color: white;
                margin-bottom: 22px;
            }

            .materials-welcome span {
                color: #829fff;
                font-size: 11px;
                letter-spacing: 1.5px;
            }

            .materials-welcome h2 {
                margin: 8px 0 6px;
            }

            .materials-welcome p {
                margin: 0;
                color: #9aaac5;
                font-size: 13px;
            }

            .materials-big-icon {
                font-size: 42px;
            }

            .materials-toolbar {
                display: flex;
                gap: 12px;
                margin-bottom: 22px;
                flex-wrap: wrap;
            }

            #materialsSearch {
                flex: 1;
                min-width: 220px;
                padding: 12px 15px;
                border-radius: 11px;
                border: 1px solid #354263;
                background: #10182c;
                color: white;
                outline: none;
            }

            #materialsSearch:focus {
                border-color: #648cff;
            }

            .materials-add-btn {
                padding: 12px 18px;
                border-radius: 11px;
                background: linear-gradient(110deg, #557cff, #657dff);
                color: white;
                font-weight: 600;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
            }

            .materials-stats {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 16px;
                margin-bottom: 24px;
            }

            .materials-stats div {
                padding: 20px;
                border: 1px solid #293b5c;
                border-radius: 15px;
                background: #17243b;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }

            .materials-stats span {
                color: #9aaac5;
                font-size: 12px;
            }

            .materials-stats strong {
                color: #85a3ff;
                font-size: 26px;
            }

            .materials-library {
                padding: 24px;
                border: 1px solid #293b5c;
                border-radius: 17px;
                background: #14223a;
            }

            .materials-library-title {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 18px;
                color: white;
            }

            .materials-library-title h2 {
                margin: 0;
                font-size: 20px;
            }

            .materials-library-title span {
                color: #829fff;
                font-size: 11px;
                letter-spacing: 1.5px;
            }

            .materials-list {
                display: grid;
                gap: 12px;
            }

            .material-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 12px;
                padding: 15px 18px;
                border: 1px solid #293b5c;
                border-radius: 12px;
                background: #192944;
                color: white;
            }

            .material-item-delete {
                border: 0;
                background: #ff526322;
                color: #ff7180;
                padding: 8px 12px;
                border-radius: 8px;
                cursor: pointer;
            }

            .materials-empty {
                padding: 35px 15px;
                text-align: center;
                color: #9aaac5;
                border: 1px dashed #3a4967;
                border-radius: 13px;
            }

            @media(max-width:650px) {
                .materials-stats {
                    grid-template-columns: 1fr;
                }
            }
        `;
        document.head.appendChild(materialsStyle);

        let orbitMaterials = [];

        function renderMaterials(filterText = "") {
            const list = document.getElementById("materialsList");
            if (!list) return;

            const query = filterText.trim().toLowerCase();
            const pdfCount = orbitMaterials.filter(m => m.type === "pdf").length;
            const imgCount = orbitMaterials.filter(m => m.type === "image").length;

            document.getElementById("materialsCount").textContent = orbitMaterials.length;
            document.getElementById("materialsPDFCount").textContent = pdfCount;
            document.getElementById("materialsImageCount").textContent = imgCount;

            const filtered = orbitMaterials.filter(item =>
                item.name.toLowerCase().includes(query)
            );

            if (filtered.length === 0) {
                list.innerHTML = `
                    <div class="materials-empty">
                        <div>📂</div>
                        <h3>${query ? "No matching materials" : "Your library is waiting"}</h3>
                        <p>${query ? "Try another search keyword." : "Start by adding your first lecture or study file."}</p>
                    </div>
                `;
                return;
            }

            list.innerHTML = filtered.map(item => `
                <div class="material-item">
                    <div>
                        <strong>${item.type === "pdf" ? "📄" : "🖼️"} ${escapeScheduleText(item.name)}</strong>
                    </div>
                    <button class="material-item-delete" data-mat-delete="${item.id}">Delete</button>
                </div>
            `).join("");
        }

        document.getElementById("materialsUpload")?.addEventListener("change", event => {
            const files = Array.from(event.target.files || []);
            files.forEach(file => {
                const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
                orbitMaterials.push({
                    id: Date.now() + Math.random(),
                    name: file.name,
                    type: isPdf ? "pdf" : "image"
                });
            });
            event.target.value = "";
            renderMaterials(document.getElementById("materialsSearch").value);
        });

        document.getElementById("materialsSearch")?.addEventListener("input", event => {
            renderMaterials(event.target.value);
        });

        document.getElementById("materialsList")?.addEventListener("click", event => {
            const btn = event.target.closest("[data-mat-delete]");
            if (!btn) return;
            orbitMaterials = orbitMaterials.filter(item => String(item.id) !== btn.dataset.matDelete);
            renderMaterials(document.getElementById("materialsSearch").value);
        });

        renderMaterials();

        // ==================================
        // ORBIT - Unified Page Navigation
        // ==================================

        const allSubPages = [
            coursesPage,
            schedulePage,
            orbitTasksPage,
            focusPage,
            orbitMaterialsPage
        ];

        document.querySelectorAll(".sidebar nav a").forEach(link => {
            link.addEventListener("click", () => {
                const pageName = link.textContent.replace(/[▦▤✓◷▣]/g, "").trim();

                allSubPages.forEach(page => {
                    if (page) page.style.display = "none";
                });

                if (pageName === "Dashboard") {
                    dashboardSections.forEach(section => {
                        if (section) section.style.display = "";
                    });
                    return;
                }

                dashboardSections.forEach(section => {
                    if (section) section.style.display = "none";
                });

                let targetPage = null;
                if (pageName === "My Courses") targetPage = coursesPage;
                else if (pageName === "Schedule") targetPage = schedulePage;
                else if (pageName === "Tasks") {
                    targetPage = orbitTasksPage;
                    renderOrbitTasksPage();
                } else if (pageName === "Focus Timer") {
                    targetPage = focusPage;
                    updateFocusDisplay();
                } else if (pageName === "Study Materials") {
                    targetPage = orbitMaterialsPage;
                    renderMaterials(document.getElementById("materialsSearch")?.value || "");
                }

                if (targetPage) {
                    targetPage.style.display = "block";
                    targetPage.classList.remove("orbit-page-enter");
                    void targetPage.offsetWidth;
                    targetPage.classList.add("orbit-page-enter");
                }
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mountOrbit, { once: true });
    } else {
        mountOrbit();
    }
})();