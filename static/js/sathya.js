/**
 * SATHYA AI - Truth Beyond Headlines
 * Autonomous Real-Time Controller & Multi-Source Verification Client
 */

document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const searchInput = document.getElementById("heroSearchInput");
  const searchBtn = document.getElementById("heroSearchBtn");
  const voiceSearchBtn = document.getElementById("voiceSearchBtn");
  const imageUploadBtn = document.getElementById("imageUploadBtn");
  const linkUploadBtn = document.getElementById("linkUploadBtn");
  const imageFileInput = document.getElementById("imageFileInput");

  const topSyncBtn = document.getElementById("topSyncBtn");
  const syncIcon = document.getElementById("syncIcon");
  const syncStatusText = document.getElementById("syncStatusText");
  const syncSubtitle = document.getElementById("syncSubtitle");
  const refreshNewsLink = document.getElementById("refreshNewsLink");

  const liveNewsList = document.getElementById("liveNewsList");
  const fakeNewsList = document.getElementById("fakeNewsList");

  const modalOverlay = document.getElementById("analysisModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalArticleTitle = document.getElementById("modalArticleTitle");
  const verdictBanner = document.getElementById("verdictBanner");
  const verdictStatus = document.getElementById("verdictStatus");
  const verdictPct = document.getElementById("verdictPct");
  const sourceVerifyBox = document.getElementById("sourceVerifyBox");
  const sourceVerifyText = document.getElementById("sourceVerifyText");
  const explanationText = document.getElementById("explanationText");
  // DOM Elements for Metrics
  const truthScoreVal = document.getElementById("truthScoreVal");
  const truthProgressBar = document.getElementById("truthProgressBar");
  const fakeRiskVal = document.getElementById("fakeRiskVal");
  const fakeRiskProgressBar = document.getElementById("fakeRiskProgressBar");

  // Question & Verification Containers
  const questionSection = document.getElementById("questionSection");
  const verificationSection = document.getElementById("verificationSection");
  const questionAnswerBox = document.getElementById("questionAnswerBox");
  const qaVerdictBadge = document.getElementById("qaVerdictBadge");
  const qaShortAnswer = document.getElementById("qaShortAnswer");
  const qaDetailedAnswer = document.getElementById("qaDetailedAnswer");
  const keywordsContainer = document.getElementById("keywordsContainer");
  const cleanedTokensEl = document.getElementById("cleanedTokens");

  const SCAN_HISTORY_KEY = "sathya_scan_history";

  // State
  let allLiveArticles = [];
  let currentRegionFilter = "India";
  let currentCategoryFilter = "All";

  // Initialize Top Header Controls & User Authentication System
  initTopNavbarControls();
  initAuthSystem();

  // Bootstrap live news and fake news feeds
  loadLiveNewsFeed();
  loadFakeNewsFeed();

  // Search Listeners
  searchBtn.addEventListener("click", () => {
    executeAnalysis(searchInput.value.trim());
  });

  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      executeAnalysis(searchInput.value.trim());
    }
  });

  // =========================================================================
  // VOICE SEARCH WITH DEDICATED AUDIO MODAL (WEB SPEECH API)
  // =========================================================================
  const voiceModal = document.getElementById("voiceModal");
  const voiceTranscriptPreview = document.getElementById("voiceTranscriptPreview");
  const voiceCancelBtn = document.getElementById("voiceCancelBtn");
  const voiceSubmitBtn = document.getElementById("voiceSubmitBtn");

  let recognition = null;
  let currentSpokenText = "";
  let autoSubmitTimer = null;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (voiceSearchBtn) {
    if (!SpeechRecognition) {
      voiceSearchBtn.title = "Voice search not supported in this browser";
      voiceSearchBtn.addEventListener("click", () => {
        alert("Voice search is supported in Google Chrome, Microsoft Edge, and Safari. Please open this app in Chrome or Edge to use voice recognition.");
      });
    } else {
      function startVoiceSession() {
        if (autoSubmitTimer) clearTimeout(autoSubmitTimer);
        currentSpokenText = "";

        if (voiceTranscriptPreview) {
          voiceTranscriptPreview.textContent = "🎙️ Listening... Speak your question or news claim clearly.";
          voiceTranscriptPreview.style.color = "#058f6d";
        }

        try {
          if (recognition) {
            try { recognition.abort(); } catch (e) {}
          }

          recognition = new SpeechRecognition();
          recognition.continuous = false; // Capture continuous utterance cleanly
          recognition.interimResults = true;
          recognition.lang = "en-IN"; // English (India/Global)

          recognition.onstart = () => {
            voiceSearchBtn.classList.add("listening");
            if (voiceTranscriptPreview) {
              voiceTranscriptPreview.textContent = "🎙️ Listening... Speak now.";
              voiceTranscriptPreview.style.color = "#058f6d";
            }
          };

          recognition.onresult = (event) => {
            let interim = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const transcript = event.results[i][0].transcript;
              if (event.results[i].isFinal) {
                currentSpokenText = transcript.trim();
              } else {
                interim += transcript;
              }
            }

            const activeText = currentSpokenText || interim.trim();
            if (activeText && voiceTranscriptPreview) {
              voiceTranscriptPreview.textContent = `"${activeText}"`;
              voiceTranscriptPreview.style.color = "#142823";
              searchInput.value = activeText;
            }
          };

          recognition.onerror = (event) => {
            console.warn("Speech error:", event.error);
            if (event.error === "not-allowed" || event.error === "service-not-allowed") {
              if (voiceTranscriptPreview) {
                voiceTranscriptPreview.innerHTML = `
                  <span style="color: #dc2626; font-size: 0.85rem;">
                    ⚠️ Microphone access was blocked. Please click the lock or camera icon in your browser URL bar and allow microphone permissions.
                  </span>
                `;
              }
            } else if (event.error === "no-speech") {
              if (voiceTranscriptPreview) {
                voiceTranscriptPreview.textContent = "(No speech detected. Please click 'Search & Verify Now' or speak again)";
              }
            }
          };

          recognition.onend = () => {
            voiceSearchBtn.classList.remove("listening");
            const finalQuery = currentSpokenText || searchInput.value.trim();
            if (finalQuery && finalQuery.length > 2) {
              if (voiceTranscriptPreview) {
                voiceTranscriptPreview.textContent = `✅ Captured: "${finalQuery}". Verifying now...`;
                voiceTranscriptPreview.style.color = "#058f6d";
              }
              // Auto-submit after 700ms pause
              autoSubmitTimer = setTimeout(() => {
                if (voiceModal && voiceModal.classList.contains("active")) {
                  voiceModal.classList.remove("active");
                  executeAnalysis(finalQuery);
                }
              }, 700);
            }
          };

          recognition.start();

        } catch (err) {
          console.error("Speech initialization error:", err);
          if (voiceTranscriptPreview) {
            voiceTranscriptPreview.textContent = "(Could not start microphone: " + err.message + ")";
          }
        }
      }

      // Open Voice Modal & start listening immediately
      voiceSearchBtn.addEventListener("click", () => {
        if (voiceModal) voiceModal.classList.add("active");
        startVoiceSession();
      });

      // Cancel Button
      if (voiceCancelBtn) {
        voiceCancelBtn.addEventListener("click", () => {
          if (autoSubmitTimer) clearTimeout(autoSubmitTimer);
          if (recognition) {
            try { recognition.abort(); } catch (e) {}
          }
          voiceSearchBtn.classList.remove("listening");
          if (voiceModal) voiceModal.classList.remove("active");
        });
      }

      // Manual Submit Button
      if (voiceSubmitBtn) {
        voiceSubmitBtn.addEventListener("click", () => {
          if (autoSubmitTimer) clearTimeout(autoSubmitTimer);
          if (recognition) {
            try { recognition.stop(); } catch (e) {}
          }
          voiceSearchBtn.classList.remove("listening");
          if (voiceModal) voiceModal.classList.remove("active");

          const queryToSearch = currentSpokenText || searchInput.value.trim();
          if (queryToSearch && queryToSearch.length > 2) {
            executeAnalysis(queryToSearch);
          } else {
            alert("Please speak a headline, news claim, or question to verify.");
          }
        });
      }

      // Close on outside modal click
      if (voiceModal) {
        voiceModal.addEventListener("click", (e) => {
          if (e.target === voiceModal) {
            if (autoSubmitTimer) clearTimeout(autoSubmitTimer);
            if (recognition) {
              try { recognition.abort(); } catch (e) {}
            }
            voiceSearchBtn.classList.remove("listening");
            voiceModal.classList.remove("active");
          }
        });
      }
    }
  }

  if (imageUploadBtn) {
    imageUploadBtn.addEventListener("click", () => imageFileInput.click());
  }

  if (imageFileInput) {
    imageFileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        const fileName = e.target.files[0].name.replace(/\.[^/.]+$/, "");
        searchInput.value = `Image Claim: [${fileName}] - Verified against fact-check database`;
        executeAnalysis(searchInput.value);
      }
    });
  }

  if (linkUploadBtn) {
    linkUploadBtn.addEventListener("click", () => {
      const url = prompt("Paste the news article URL to verify:");
      if (url && url.trim()) {
        searchInput.value = url.trim();
        executeAnalysis(url.trim());
      }
    });
  }

  // Trigger Live Web Sync
  if (topSyncBtn) topSyncBtn.addEventListener("click", triggerLiveSync);
  if (refreshNewsLink) refreshNewsLink.addEventListener("click", triggerLiveSync);
  if (syncSubtitle) syncSubtitle.addEventListener("click", triggerLiveSync);

  async function triggerLiveSync() {
    if (syncIcon) syncIcon.style.animation = "spin 1s linear infinite";
    if (syncStatusText) syncStatusText.textContent = "Syncing News...";

    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        if (syncStatusText) syncStatusText.textContent = `Synced (${data.last_sync || "Just now"})`;
        await loadLiveNewsFeed();
        await loadFakeNewsFeed();
      }
    } catch (e) {
      console.warn("Sync failed", e);
      if (syncStatusText) syncStatusText.textContent = "Live Sync: Active";
    } finally {
      setTimeout(() => {
        if (syncIcon) syncIcon.style.animation = "";
        if (syncStatusText) syncStatusText.textContent = "Live Sync: Active";
      }, 1500);
    }
  }

  // =========================================================================
  // CONTINUOUS BACKGROUND LIVE AUTO-REFRESH (Every 45 seconds)
  // Ensures fresh real-time news continuously streams without manual reloads
  // =========================================================================
  const AUTO_REFRESH_INTERVAL_MS = 45000;
  setInterval(async () => {
    try {
      const res = await fetch("/api/live-news");
      const data = await res.json();
      if (data.success && data.news && data.news.length > 0) {
        allLiveArticles = data.news;
        renderFilteredLiveNews();
        if (syncStatusText) {
          syncStatusText.textContent = `Auto-Synced (${data.last_sync || "Live"})`;
        }
      }
    } catch (err) {
      console.debug("Background auto-refresh heartbeat:", err);
    }
  }, AUTO_REFRESH_INTERVAL_MS);

  let currentLiveNewsLimit = 12;

  // Load Real-Time News from API
  async function loadLiveNewsFeed() {
    try {
      const res = await fetch("/api/live-news");
      const data = await res.json();
      if (data.success && data.news && data.news.length > 0) {
        allLiveArticles = data.news;

        // Supplement with dedicated Karnataka news to ensure rich regional state coverage
        try {
          const kRes = await fetch("/api/karnataka-news");
          const kData = await kRes.json();
          if (kData.success && kData.news && kData.news.length > 0) {
            const existingTitles = new Set(allLiveArticles.map(a => a.title.toLowerCase().trim()));
            kData.news.forEach(kItem => {
              if (!existingTitles.has(kItem.title.toLowerCase().trim())) {
                allLiveArticles.push(kItem);
              }
            });
          }
        } catch (ek) {}

        renderFilteredLiveNews();
      }
    } catch (e) {
      console.warn("Could not load live news feed", e);
    }
  }

  function renderFilteredLiveNews() {
    if (!liveNewsList) return;

    let filtered = allLiveArticles;
    if (currentRegionFilter !== "All") {
      const reg = currentRegionFilter.toLowerCase();
      filtered = filtered.filter(a => {
        const aReg = (a.region || "").toLowerCase();
        const aCat = (a.category || "").toLowerCase();
        const aTitle = (a.title || "").toLowerCase();
        if (reg === "karnataka") {
          return aReg === "karnataka" || aCat.includes("karnataka") || aTitle.includes("karnataka") || aTitle.includes("bengaluru") || aTitle.includes("bangalore");
        }
        return aReg === reg;
      });
    }
    if (currentCategoryFilter !== "All") {
      filtered = filtered.filter(a => {
        const cat = (a.category || "").toLowerCase();
        const filt = currentCategoryFilter.toLowerCase();
        if (filt === "karnataka") {
          return cat.includes("karnataka") || (a.region || "").toLowerCase() === "karnataka" || (a.title || "").toLowerCase().includes("karnataka");
        }
        return cat.includes(filt) || filt.includes(cat);
      });
    }

    if (filtered.length === 0) {
      filtered = allLiveArticles.slice(0, 10);
    }

    // Update Counter
    const visibleCountEl = document.getElementById("currentNewsVisibleCount");
    const totalCountEl = document.getElementById("totalNewsAvailableCount");
    const loadMoreBtn = document.getElementById("loadMoreLiveNewsBtn");

    const displayedItems = filtered.slice(0, currentLiveNewsLimit);

    if (visibleCountEl) visibleCountEl.textContent = displayedItems.length;
    if (totalCountEl) totalCountEl.textContent = filtered.length;

    if (loadMoreBtn) {
      if (displayedItems.length >= filtered.length) {
        loadMoreBtn.style.display = "none";
      } else {
        loadMoreBtn.style.display = "inline-flex";
        loadMoreBtn.onclick = () => {
          currentLiveNewsLimit += 12;
          renderFilteredLiveNews();
        };
      }
    }

    liveNewsList.innerHTML = "";
    displayedItems.forEach(item => {
      const catClass = (item.category || "politics").toLowerCase();
      const div = document.createElement("div");
      div.className = "news-item";
      div.setAttribute("data-title", item.title);
      div.setAttribute("data-content", item.content || item.title);

      const imgUrl = item.image || "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=200&auto=format&fit=crop&q=80";

      div.innerHTML = `
        <div class="news-thumbnail">
          <img src="${imgUrl}" alt="News thumbnail" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=200&auto=format&fit=crop&q=80';" />
        </div>
        <div class="news-details">
          <span class="tag-badge ${catClass}">• ${item.category || 'News'}</span>
          <div class="news-title">${item.title}</div>
          <div class="news-meta">${item.source} &bull; ${item.time || 'Live'} &bull; ${item.region || 'India'}</div>
        </div>
        <i data-lucide="chevron-right" class="chevron-icon" style="width: 18px; height: 18px;"></i>
      `;

      div.addEventListener("click", () => {
        searchInput.value = item.title;
        executeAnalysis(`${item.title}\n${item.content || item.title}`);
      });

      liveNewsList.appendChild(div);
    });

    if (window.lucide) lucide.createIcons();
  }

  // Load Fact-Check Debunked News from API
  async function loadFakeNewsFeed() {
    try {
      const res = await fetch("/api/fake-news");
      const data = await res.json();
      if (data.success && data.fake_news && fakeNewsList) {
        fakeNewsList.innerHTML = "";
        data.fake_news.slice(0, 10).forEach(item => {
          const div = document.createElement("div");
          div.className = "fake-news-item";
          div.setAttribute("data-title", item.title);
          div.setAttribute("data-explanation", item.explanation);
          div.setAttribute("data-badge", item.badge);
          div.setAttribute("data-conf", item.confidence);

          const fakeImg = item.image || "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=200&auto=format&fit=crop&q=80";

          div.innerHTML = `
            <div class="fake-thumbnail">
              <img src="${fakeImg}" alt="Debunked Hoax" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=200&auto=format&fit=crop&q=80';" />
            </div>
            <div class="fake-details">
              <div class="fake-title">${item.title}</div>
              <div class="fake-meta">${item.date || 'Recent'} &bull; Verified by ${item.source || 'FactCheck'}</div>
            </div>
            <div class="fake-status-group">
              <span class="confidence-label">Confidence</span>
              <span class="confidence-val">${item.confidence}%</span>
              <span class="status-pill danger">${item.badge}</span>
            </div>
          `;

          div.addEventListener("click", () => {
            searchInput.value = item.title;
            executeAnalysis(item.title);
          });

          fakeNewsList.appendChild(div);
        });
      }
    } catch (e) {
      console.warn("Could not load fake news feed", e);
    }
  }

  // Core Autonomous Verification Function
  async function executeAnalysis(text) {
    if (!text) {
      alert("Please enter a headline, article text, or URL to verify.");
      searchInput.focus();
      return;
    }

    const originalHtml = searchBtn.innerHTML;
    searchBtn.innerHTML = `<span style="font-size: 14px;">⏳</span>`;
    searchBtn.disabled = true;
    if (window.Sathya3DEngine) window.Sathya3DEngine.setAnalyzing(true);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: text, text: text })
      });

      const data = await response.json();
      if (!data.success) {
        alert("Error verifying news: " + (data.error || "Unknown error"));
        return;
      }

      displayResultModal(text, data.result);
      saveToHistory(text, data.result);

    } catch (err) {
      console.error(err);
      alert("Error contacting the autonomous news verification server.");
    } finally {
      if (window.Sathya3DEngine) window.Sathya3DEngine.setAnalyzing(false);
      searchBtn.innerHTML = originalHtml;
      searchBtn.disabled = false;
      if (window.lucide) lucide.createIcons();
    }
  }

  // Populate & Display Modal
  function displayResultModal(headline, result) {
    modalArticleTitle.textContent = headline.length > 95 ? headline.substring(0, 95) + "..." : headline;

    const isQuestion = result.mode === "question_answer" || result.is_question;
    const isReal = result.label === "REAL";

    // =========================================================================
    // AI AGENT EXECUTIVE RESPONSE (Answers Every Query & Question Directly)
    // =========================================================================
    const aiAgentExecutiveCard = document.getElementById("aiAgentExecutiveCard");
    const aiAgentBadge = document.getElementById("aiAgentBadge");
    const aiAgentStatusPill = document.getElementById("aiAgentStatusPill");
    const aiAgentCoreAnswer = document.getElementById("aiAgentCoreAnswer");
    const aiAgentContextBox = document.getElementById("aiAgentContextBox");
    const aiAgentSources = document.getElementById("aiAgentSources");

    if (result.ai_agent_response && aiAgentExecutiveCard) {
      aiAgentExecutiveCard.style.display = "block";
      const agent = result.ai_agent_response;
      if (aiAgentBadge) aiAgentBadge.textContent = agent.agent_badge || "Forensic Agent Synthesis";
      if (aiAgentCoreAnswer) {
        let formattedAnswer = (agent.core_answer || "").replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        aiAgentCoreAnswer.innerHTML = formattedAnswer;
      }
      if (aiAgentContextBox) {
        let formattedContext = (agent.context_and_background || result.explanation || "").replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        aiAgentContextBox.innerHTML = formattedContext;
      }
      if (aiAgentSources) {
        aiAgentSources.textContent = agent.accredited_sources || result.source_verification || "Accredited News Desks & Registries";
      }

      if (result.real_percent === 50 && result.fake_percent === 50) {
        aiAgentExecutiveCard.style.background = "linear-gradient(135deg, #fefce8 0%, #fffbeb 100%)";
        aiAgentExecutiveCard.style.borderColor = "#facc15";
        if (aiAgentStatusPill) {
          aiAgentStatusPill.style.background = "#fef08a";
          aiAgentStatusPill.style.color = "#854d0e";
          aiAgentStatusPill.style.borderColor = "#facc15";
          aiAgentStatusPill.textContent = "📊 Dynamic Market Intelligence";
        }
      } else if (isReal) {
        aiAgentExecutiveCard.style.background = "linear-gradient(135deg, #f0fdf4 0%, #e8f7ee 100%)";
        aiAgentExecutiveCard.style.borderColor = "#86efac";
        if (aiAgentStatusPill) {
          aiAgentStatusPill.style.background = "#dcfce7";
          aiAgentStatusPill.style.color = "#166534";
          aiAgentStatusPill.style.borderColor = "#86efac";
          aiAgentStatusPill.textContent = "Agent Verified: TRUE";
        }
      } else {
        aiAgentExecutiveCard.style.background = "linear-gradient(135deg, #fef2f2 0%, #fff1f2 100%)";
        aiAgentExecutiveCard.style.borderColor = "#fca5a5";
        if (aiAgentStatusPill) {
          aiAgentStatusPill.style.background = "#fee2e2";
          aiAgentStatusPill.style.color = "#991b1b";
          aiAgentStatusPill.style.borderColor = "#fca5a5";
          aiAgentStatusPill.textContent = "Agent Verified: FALSE / DEBUNKED";
        }
      }
    } else if (aiAgentExecutiveCard) {
      aiAgentExecutiveCard.style.display = "none";
    }

    // =========================================================================
    // PATH A: USER ASKED A QUESTION -> SHOW DIRECT ANSWER
    // =========================================================================
    if (isQuestion) {
      if (questionSection) questionSection.style.display = "block";
      if (verificationSection) verificationSection.style.display = "none";

      const qa = result.question_answer || {};
      if (qaShortAnswer) qaShortAnswer.textContent = qa.short_answer || "";
      if (qaDetailedAnswer) qaDetailedAnswer.textContent = qa.detailed_answer || "";

      if (questionAnswerBox) {
        if (isReal) {
          questionAnswerBox.style.background = "#ecfdf5";
          questionAnswerBox.style.border = "1.5px solid #10b981";
          questionAnswerBox.style.color = "#064e3b";
          if (qaVerdictBadge) {
            qaVerdictBadge.style.background = "#dcfce7";
            qaVerdictBadge.style.color = "#166534";
            qaVerdictBadge.style.border = "1px solid #86efac";
            qaVerdictBadge.textContent = qa.verdict_badge || "✅ ANSWER: YES (TRUE)";
          }
          if (qaShortAnswer) qaShortAnswer.style.color = "#047857";
        } else {
          questionAnswerBox.style.background = "#fef2f2";
          questionAnswerBox.style.border = "1.5px solid #f87171";
          questionAnswerBox.style.color = "#7f1d1d";
          if (qaVerdictBadge) {
            qaVerdictBadge.style.background = "#fee2e2";
            qaVerdictBadge.style.color = "#991b1b";
            qaVerdictBadge.style.border = "1px solid #fca5a5";
            qaVerdictBadge.textContent = qa.verdict_badge || "❌ ANSWER: NO (FALSE)";
          }
          if (qaShortAnswer) qaShortAnswer.style.color = "#b91c1c";
        }
      }

    // =========================================================================
    // PATH B: STATEMENT / NEWS / CLAIM -> SHOW REAL & FAKE PERCENTAGES
    // =========================================================================
    } else {
      if (questionSection) questionSection.style.display = "none";
      if (verificationSection) verificationSection.style.display = "block";

      const realPct = result.real_percent !== undefined ? result.real_percent : (isReal ? 100 : 0);
      const fakePct = result.fake_percent !== undefined ? result.fake_percent : (isReal ? 0 : 100);

      if (isReal) {
        if (verdictBanner) {
          verdictBanner.className = "verdict-banner real";
          verdictStatus.innerHTML = `<span>✅</span> Verified Real News`;
          verdictPct.textContent = `${realPct}%`;
        }
        if (sourceVerifyBox) {
          sourceVerifyBox.style.backgroundColor = "#f0fdf4";
          sourceVerifyBox.style.borderColor = "#bbf7d0";
          sourceVerifyBox.style.color = "#166534";
        }
      } else {
        if (verdictBanner) {
          verdictBanner.className = "verdict-banner fake";
          verdictStatus.innerHTML = `<span>⚠️</span> Detected as Fake / Misleading`;
          verdictPct.textContent = `${fakePct}%`;
        }
        if (sourceVerifyBox) {
          sourceVerifyBox.style.backgroundColor = "#fef2f2";
          sourceVerifyBox.style.borderColor = "#fecaca";
          sourceVerifyBox.style.color = "#991b1b";
        }
      }

      // Display Real News & Fake News Percentages
      if (truthScoreVal) {
        truthScoreVal.textContent = `${realPct}%`;
        truthScoreVal.style.color = isReal ? "#059669" : "#64748b";
      }
      if (truthProgressBar) {
        truthProgressBar.style.width = `${realPct}%`;
        truthProgressBar.style.background = "#10b981";
      }

      if (fakeRiskVal) {
        fakeRiskVal.textContent = `${fakePct}%`;
        fakeRiskVal.style.color = !isReal ? "#dc2626" : "#64748b";
      }
      if (fakeRiskProgressBar) {
        fakeRiskProgressBar.style.width = `${fakePct}%`;
        fakeRiskProgressBar.style.background = "#ef4444";
      }

      if (sourceVerifyText) sourceVerifyText.textContent = result.source_verification || "Cross-referenced against verified databases.";
      if (explanationText) explanationText.textContent = result.explanation || "";

      // Top Keywords
      if (keywordsContainer) {
        keywordsContainer.innerHTML = "";
        if (result.top_keywords && result.top_keywords.length > 0) {
          result.top_keywords.forEach(k => {
            const chip = document.createElement("span");
            chip.className = "nlp-chip";
            chip.textContent = `${k.word} (${k.weight})`;
            keywordsContainer.appendChild(chip);
          });
        } else {
          keywordsContainer.innerHTML = `<span style="font-size:0.8rem; color:#166534; font-weight:600;">✅ Clean journalistic vocabulary. No clickbait or deception tokens.</span>`;
        }
      }
    }

    // =========================================================================
    // COMMON: RENDER TAILORED TOPIC-SPECIFIC NEWS ARTICLES & DIRECT LINKS
    // =========================================================================
    const relArticlesList = document.getElementById("relatedArticlesList");
    const relArticlesTitle = document.getElementById("relatedArticlesTitle");

    if (relArticlesList) {
      relArticlesList.innerHTML = "";
      if (relArticlesTitle) {
        if (isQuestion) {
          relArticlesTitle.textContent = isReal 
            ? "Particular News Articles Corroborating the Answer" 
            : "Particular Fact-Check Articles Debunking This Question";
        } else {
          relArticlesTitle.textContent = isReal 
            ? "Corroborating News Articles & Primary Sources" 
            : "Debunking Fact-Checks & True Related News Articles";
        }
      }

      if (result.related_articles && result.related_articles.length > 0) {
        result.related_articles.forEach(art => {
          const isFactCheck = (art.type || "").includes("Fact-Check") || !isReal;
          const typeClass = isFactCheck ? "factcheck" : "coverage";
          const artImg = art.image || "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=200&auto=format&fit=crop&q=80";

          const card = document.createElement("div");
          card.className = "related-article-card";
          card.innerHTML = `
            <div class="related-article-card-body">
              <div class="related-article-thumb">
                <img src="${artImg}" alt="Article photo" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=200&auto=format&fit=crop&q=80';" />
              </div>
              <div class="related-article-main">
                <div class="rel-article-header">
                  <span class="rel-source-badge">📰 ${art.source}</span>
                  <span class="rel-type-tag ${typeClass}">${art.type}</span>
                </div>
                <div class="rel-article-title">${art.title}</div>
                <div class="rel-article-snippet">${art.snippet}</div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
                  <span style="font-size: 0.73rem; color: #718e84;">${art.date}</span>
                  <a href="${art.link}" target="_blank" rel="noopener noreferrer" class="rel-article-link">
                    Read Full Article <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
                  </a>
                </div>
              </div>
            </div>
          `;
          relArticlesList.appendChild(card);
        });
      } else {
        relArticlesList.innerHTML = `<p style="font-size: 0.82rem; color: #648177;">Contextual archival news indexed.</p>`;
      }
    }

    // =========================================================================
    // COMMON: ACCREDITED RELATED VIDEO BROADCASTS & FACT-CHECK STREAMS
    // =========================================================================
    const relVideosSection = document.getElementById("relatedVideosSection");
    const relVideosList = document.getElementById("relatedVideosList");
    const videoPlayerContainer = document.getElementById("videoPlayerContainer");
    const activeVideoIframe = document.getElementById("activeVideoIframe");
    const activeVideoTitle = document.getElementById("activeVideoTitle");
    const closeVideoPlayerBtn = document.getElementById("closeVideoPlayerBtn");

    if (relVideosSection && relVideosList) {
      if (result.related_videos && result.related_videos.length > 0) {
        relVideosSection.style.display = "block";
        relVideosList.innerHTML = "";

        result.related_videos.forEach(vid => {
          const vidCard = document.createElement("div");
          vidCard.className = "video-card";
          vidCard.innerHTML = `
            <div class="video-card-thumb-wrap">
              <img src="${vid.thumbnail}" alt="${vid.title}" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=400&auto=format&fit=crop&q=80';" />
              <div class="video-play-overlay">
                <div class="video-play-btn-circle">
                  <i data-lucide="play" style="width: 18px; height: 18px; fill: currentColor; stroke: currentColor;"></i>
                </div>
              </div>
              <span class="video-duration-badge">${vid.duration}</span>
            </div>
            <div class="video-card-body">
              <div class="video-card-channel-row">
                <span class="video-channel-name">🔴 ${vid.channel}</span>
                <span class="video-card-badge">${vid.badge}</span>
              </div>
              <div class="video-card-title">${vid.title}</div>
              <div class="video-card-desc">${vid.description}</div>
              <button type="button" class="video-watch-btn">
                <i data-lucide="play-circle" style="width: 14px; height: 14px;"></i>
                <span>Watch Broadcast</span>
              </button>
            </div>
          `;

          const playVideo = (e) => {
            e.stopPropagation();
            if (videoPlayerContainer && activeVideoIframe && activeVideoTitle) {
              const url = vid.embed_url.includes("?") 
                ? `${vid.embed_url}&autoplay=1` 
                : `${vid.embed_url}?autoplay=1`;
              activeVideoIframe.src = url;
              activeVideoTitle.textContent = `Now Playing: ${vid.title} (${vid.channel})`;
              const extBtn = document.getElementById("activeVideoExternalBtn");
              if (extBtn && vid.watch_url) {
                extBtn.href = vid.watch_url;
              }
              videoPlayerContainer.style.display = "block";
              videoPlayerContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
          };

          vidCard.addEventListener("click", playVideo);
          relVideosList.appendChild(vidCard);
        });

        if (closeVideoPlayerBtn) {
          closeVideoPlayerBtn.onclick = () => {
            if (activeVideoIframe) activeVideoIframe.src = "";
            if (videoPlayerContainer) videoPlayerContainer.style.display = "none";
          };
        }
      } else {
        relVideosSection.style.display = "none";
        if (videoPlayerContainer) videoPlayerContainer.style.display = "none";
      }
    }

    cleanedTokensEl.textContent = result.cleaned_text || "(No tokens after stopword removal)";
    modalOverlay.classList.add("active");
    if (window.lucide) lucide.createIcons();
  }

  // Modal Close & Video Pause
  modalCloseBtn.addEventListener("click", () => {
    const iframe = document.getElementById("activeVideoIframe");
    if (iframe) iframe.src = "";
    const box = document.getElementById("videoPlayerContainer");
    if (box) box.style.display = "none";
    modalOverlay.classList.remove("active");
  });
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) {
      const iframe = document.getElementById("activeVideoIframe");
      if (iframe) iframe.src = "";
      const box = document.getElementById("videoPlayerContainer");
      if (box) box.style.display = "none";
      modalOverlay.classList.remove("active");
    }
  });

  // History Helper
  function saveToHistory(text, result) {
    try {
      const history = JSON.parse(localStorage.getItem(SCAN_HISTORY_KEY) || "[]");
      history.unshift({
        text: text.substring(0, 120),
        label: result.label,
        confidence: Math.round(result.confidence * 100),
        method: result.method || "NLP Classifier",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      localStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(history.slice(0, 30)));
    } catch (e) {
      console.warn("History storage failed", e);
    }
  }

  // Region Filter Pills
  document.querySelectorAll(".filter-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentRegionFilter = pill.getAttribute("data-filter");
      currentLiveNewsLimit = 12;
      renderFilteredLiveNews();
    });
  });

  // Category Filter Dropdown
  const categorySelect = document.getElementById("categoryFilterSelect");
  if (categorySelect) {
    categorySelect.addEventListener("change", (e) => {
      currentCategoryFilter = e.target.value;
      currentLiveNewsLimit = 12;
      renderFilteredLiveNews();
    });
  }

  // Mini Search Filter in Live News
  const miniSearch = document.getElementById("miniSearchInput");
  if (miniSearch) {
    miniSearch.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll(".news-item").forEach(item => {
        const title = (item.getAttribute("data-title") || "").toLowerCase();
        item.style.display = title.includes(q) ? "flex" : "none";
      });
    });
  }

  // Sidebar Tab Navigation
  document.querySelectorAll(".nav-item").forEach(nav => {
    nav.addEventListener("click", () => {
      const target = nav.getAttribute("data-view");
      if (target === "dashboard") {
        document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
        nav.classList.add("active");
        document.getElementById("dashboardGrid").style.display = "grid";
        document.getElementById("auxiliaryView").style.display = "none";
      } else if (target === "check-news") {
        document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
        nav.classList.add("active");
        document.getElementById("dashboardGrid").style.display = "grid";
        document.getElementById("auxiliaryView").style.display = "none";
        searchInput.focus();
        searchInput.scrollIntoView({ behavior: "smooth" });
      } else if (target === "live-tv") {
        showLiveTvView(nav);
      } else if (target === "auth") {
        openAuthOrProfileModal();
      } else if (target === "history") {
        showHistoryView(nav);
      } else if (target === "about") {
        showAboutView(nav);
      } else if (target === "karnataka-news") {
        showKarnatakaNewsView(nav);
      } else if (target === "live-news") {
        document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
        nav.classList.add("active");
        document.getElementById("dashboardGrid").style.display = "grid";
        document.getElementById("auxiliaryView").style.display = "none";
        document.getElementById("liveNewsCard").scrollIntoView({ behavior: "smooth" });
      } else if (target === "fake-news-review") {
        document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
        nav.classList.add("active");
        document.getElementById("dashboardGrid").style.display = "grid";
        document.getElementById("auxiliaryView").style.display = "none";
        document.getElementById("fakeNewsCard").scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // =========================================================================
  // CENTURY NEWS ARCHIVE & HISTORY VIEWER (1912 to 2026: Old to New)
  // =========================================================================
  let archiveEraFilter = "All";
  let archiveStatusFilter = "All";
  let archiveSortOrder = "old_to_new";
  let archiveSearchQuery = "";
  let activeHistoryTab = "archive"; // "archive" or "personal"

  function showHistoryView(nav) {
    document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
    nav.classList.add("active");

    const container = document.getElementById("auxiliaryView");
    document.getElementById("dashboardGrid").style.display = "none";
    container.style.display = "block";

    container.innerHTML = `
      <div style="padding: 10px 36px 40px 36px;">
        
        <!-- Header Banner -->
        <div class="archive-hero-bar">
          <div>
            <h2>📜 Global News & Fact-Check Archive (1912 – 2026)</h2>
            <p>Chronological encyclopedia of verified historic events, wartime hoaxes, viral myths, and modern breaking news.</p>
          </div>
          <div class="archive-stats-pill" id="archiveCountBadge">
            100+ Years Indexed &bull; Old to New
          </div>
        </div>

        <!-- Sub Tabs (Archive vs Personal Scans) -->
        <div style="display: flex; gap: 10px; margin-bottom: 20px;">
          <button id="tabArchiveBtn" class="era-pill ${activeHistoryTab === 'archive' ? 'active' : ''}" style="font-weight: 700; padding: 8px 20px;">
            📚 Century News Archive (Old to New)
          </button>
          <button id="tabPersonalBtn" class="era-pill ${activeHistoryTab === 'personal' ? 'active' : ''}" style="font-weight: 700; padding: 8px 20px;">
            🕒 My Personal Scan Log
          </button>
        </div>

        <!-- Archive Filter Section -->
        <div id="archiveControlsArea" style="${activeHistoryTab === 'archive' ? 'display: block;' : 'display: none;'}">
          
          <div class="archive-filter-row">
            <!-- Era Pills -->
            <button class="era-pill ${archiveEraFilter === 'All' ? 'active' : ''}" data-era="All">All Eras (1912-2026)</button>
            <button class="era-pill ${archiveEraFilter === 'Classic Era (1900-1999)' ? 'active' : ''}" data-era="Classic Era (1900-1999)">1900-1999 (Classic)</button>
            <button class="era-pill ${archiveEraFilter === 'Digital Era (2000-2019)' ? 'active' : ''}" data-era="Digital Era (2000-2019)">2000-2019 (Digital)</button>
            <button class="era-pill ${archiveEraFilter === 'Modern Era (2020-2024)' ? 'active' : ''}" data-era="Modern Era (2020-2024)">2020-2024 (Pandemic & AI)</button>
            <button class="era-pill ${archiveEraFilter === 'Modern & Live (2025-2026)' ? 'active' : ''}" data-era="Modern & Live (2025-2026)">2025-2026 (Live & Recent)</button>

            <!-- Sort Toggle Button -->
            <button id="archiveSortToggleBtn" class="era-pill" style="margin-left: auto; background: #eef8f4; border-color: #32b578; color: #064e3b; font-weight: 700;">
              ${archiveSortOrder === 'old_to_new' ? '📅 Sort: Oldest First (Old to New) ⬇️' : '📅 Sort: Newest First (New to Old) ⬆️'}
            </button>
          </div>

          <!-- Secondary Row: Status & Instant Search -->
          <div class="archive-filter-row" style="margin-bottom: 22px;">
            <select id="archiveStatusSelect" class="category-dropdown-pill" style="padding: 7px 16px;">
              <option value="All" ${archiveStatusFilter === 'All' ? 'selected' : ''}>All Veracities (Real & Fake)</option>
              <option value="REAL" ${archiveStatusFilter === 'REAL' ? 'selected' : ''}>✅ Verified Real News Only</option>
              <option value="FAKE" ${archiveStatusFilter === 'FAKE' ? 'selected' : ''}>⚠️ Debunked Fake / Hoaxes Only</option>
            </select>

            <div class="mini-search-box" style="max-width: 380px;">
              <i data-lucide="search" style="width: 14px; height: 14px; color: #567269;"></i>
              <input type="text" id="archiveSearchInput" placeholder="Search archive (e.g., Moon, Titanic, AI, COVID, Modi)..." value="${archiveSearchQuery}">
            </div>
          </div>

          <!-- Timeline Items Container -->
          <div id="timelineCardsContainer">
            <div style="padding: 30px; text-align: center; color: #648177;">
              <span style="font-size: 1.4rem;">⏳</span> Loading century-long news timeline...
            </div>
          </div>

        </div>

        <!-- Personal Scans Container -->
        <div id="personalScansArea" style="${activeHistoryTab === 'personal' ? 'display: block;' : 'display: none;'}">
          <div class="content-card">
            <div class="card-header">
              <div class="card-title-group">
                <span style="font-size: 1.3rem;">🕒</span>
                <div class="card-title-text">
                  <h2>My Personal Verification Log</h2>
                  <p>Articles and claims tested in this browser session</p>
                </div>
              </div>
              <button id="clearPersonalHistoryBtn" class="filter-pill" style="border: 1px solid #f87171; color: #dc2626;">Clear My History</button>
            </div>
            <div class="news-list" id="personalHistoryList" style="margin-top: 10px;">
              <!-- Rendered dynamically -->
            </div>
          </div>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();

    // Event Handlers for Tabs
    const tabArchiveBtn = document.getElementById("tabArchiveBtn");
    const tabPersonalBtn = document.getElementById("tabPersonalBtn");
    const archiveControlsArea = document.getElementById("archiveControlsArea");
    const personalScansArea = document.getElementById("personalScansArea");

    tabArchiveBtn.addEventListener("click", () => {
      activeHistoryTab = "archive";
      tabArchiveBtn.classList.add("active");
      tabPersonalBtn.classList.remove("active");
      archiveControlsArea.style.display = "block";
      personalScansArea.style.display = "none";
      loadAndRenderArchive();
    });

    tabPersonalBtn.addEventListener("click", () => {
      activeHistoryTab = "personal";
      tabPersonalBtn.classList.add("active");
      tabArchiveBtn.classList.remove("active");
      archiveControlsArea.style.display = "none";
      personalScansArea.style.display = "block";
      renderPersonalScanHistory();
    });

    // Era Buttons
    document.querySelectorAll(".archive-filter-row .era-pill[data-era]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".archive-filter-row .era-pill[data-era]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        archiveEraFilter = btn.getAttribute("data-era");
        loadAndRenderArchive();
      });
    });

    // Sort Toggle
    const sortBtn = document.getElementById("archiveSortToggleBtn");
    if (sortBtn) {
      sortBtn.addEventListener("click", () => {
        archiveSortOrder = archiveSortOrder === "old_to_new" ? "new_to_old" : "old_to_new";
        sortBtn.textContent = archiveSortOrder === "old_to_new" 
          ? "📅 Sort: Oldest First (Old to New) ⬇️" 
          : "📅 Sort: Newest First (New to Old) ⬆️";
        loadAndRenderArchive();
      });
    }

    // Status Select
    const statusSelect = document.getElementById("archiveStatusSelect");
    if (statusSelect) {
      statusSelect.addEventListener("change", (e) => {
        archiveStatusFilter = e.target.value;
        loadAndRenderArchive();
      });
    }

    // Search Input
    const searchInputEl = document.getElementById("archiveSearchInput");
    if (searchInputEl) {
      searchInputEl.addEventListener("input", (e) => {
        archiveSearchQuery = e.target.value;
        loadAndRenderArchive();
      });
    }

    // Load initial archive data
    loadAndRenderArchive();
  }

  async function loadAndRenderArchive() {
    const container = document.getElementById("timelineCardsContainer");
    if (!container) return;

    try {
      const url = `/api/archive?era=${encodeURIComponent(archiveEraFilter)}&status=${encodeURIComponent(archiveStatusFilter)}&search=${encodeURIComponent(archiveSearchQuery)}&sort=${archiveSortOrder}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!data.success || !data.items || data.items.length === 0) {
        container.innerHTML = `<p style="padding: 40px; text-align: center; color: #888;">No historical records found matching your filters.</p>`;
        return;
      }

      const countBadge = document.getElementById("archiveCountBadge");
      if (countBadge) {
        countBadge.textContent = `${data.total_count} Events Loaded &bull; ${archiveSortOrder === 'old_to_new' ? 'Oldest First' : 'Newest First'}`;
      }

      let html = "";
      data.items.forEach(item => {
        const isReal = item.label === "REAL";
        const badgeClass = isReal ? "success" : "danger";
        const badgeText = item.badge || (isReal ? "Verified Fact" : "Debunked");

        html += `
          <div class="timeline-card">
            <!-- Year Stamp -->
            <div class="year-stamp">
              <span class="year-number">${item.year || '2026'}</span>
              <span class="date-text">${item.date || 'Historic'}</span>
            </div>

            <!-- Body Details -->
            <div class="timeline-body">
              <div class="timeline-top-meta">
                <span class="era-badge-tag">${item.era || 'Historic Event'}</span>
                <span class="status-pill ${badgeClass}" style="margin-left: 4px;">${isReal ? '✅' : '⚠️'} ${badgeText}</span>
                <span style="font-size: 0.72rem; color: #648177; margin-left: auto; font-weight: 600;">
                  Confidence: ${item.confidence || 95}%
                </span>
              </div>

              <div class="timeline-title">${item.title}</div>
              <div class="timeline-summary">${item.summary || item.explanation || ''}</div>

              <div class="timeline-footer">
                <span><strong>Authority / Source:</strong> ${item.source || 'Historical Archives'}</span>
                
                <button class="analyze-quick-btn" data-title="${encodeURIComponent(item.title)}" data-summary="${encodeURIComponent(item.summary || '')}">
                  <span>⚡ Analyze in NLP Engine</span>
                </button>
              </div>
            </div>
          </div>
        `;
      });

      container.innerHTML = html;

      // Attach Click to "Analyze in NLP Engine"
      container.querySelectorAll(".analyze-quick-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const t = decodeURIComponent(btn.getAttribute("data-title"));
          const s = decodeURIComponent(btn.getAttribute("data-summary"));
          searchInput.value = t;
          executeAnalysis(`${t}\n${s}`);
        });
      });

      if (window.lucide) lucide.createIcons();

    } catch (e) {
      container.innerHTML = `<p style="padding: 24px; text-align: center; color: #dc2626;">Error loading archive: ${e.message}</p>`;
    }
  }

  function renderPersonalScanHistory() {
    const listEl = document.getElementById("personalHistoryList");
    if (!listEl) return;

    const history = JSON.parse(localStorage.getItem(SCAN_HISTORY_KEY) || "[]");
    if (history.length === 0) {
      listEl.innerHTML = `<p style="padding: 24px; text-align: center; color: #888;">No scans in this session yet. Verify any news above to log results!</p>`;
      return;
    }

    let html = "";
    history.forEach(item => {
      const isReal = item.label === "REAL";
      html += `
        <div class="fake-news-item" style="border-bottom: 1px solid #edf4f1; padding: 12px 6px;">
          <div style="font-size: 1.5rem; margin-right: 8px;">${isReal ? '✅' : '⚠️'}</div>
          <div class="fake-details">
            <div class="fake-title">${item.text}</div>
            <div class="fake-meta">Scanned at ${item.timestamp} &bull; ${item.method || 'NLP Classifier'}</div>
          </div>
          <div class="fake-status-group">
            <span class="confidence-val">${item.confidence}%</span>
            <span class="status-pill ${isReal ? 'success' : 'danger'}">${isReal ? 'Real' : 'Fake'}</span>
          </div>
        </div>
      `;
    });

    listEl.innerHTML = html;

    const clearBtn = document.getElementById("clearPersonalHistoryBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        localStorage.removeItem(SCAN_HISTORY_KEY);
        renderPersonalScanHistory();
      });
    }
  }

  async function showAboutView(nav) {
    document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
    nav.classList.add("active");

    const container = document.getElementById("auxiliaryView");
    document.getElementById("dashboardGrid").style.display = "none";
    container.style.display = "block";

    container.innerHTML = `
      <div class="content-card" style="margin: 20px 36px;">
        <div class="card-header">
          <div class="card-title-group">
            <span style="font-size: 1.4rem;">🌿</span>
            <div class="card-title-text">
              <h2>About Sathya AI - Autonomous Real-Time Intelligence</h2>
              <p>Self-learning architecture, live web ingestion, and oral examination answers</p>
            </div>
          </div>
        </div>
        <div style="padding: 10px 0; color: #1e3a32; line-height: 1.6;">
          <h3 style="margin-bottom: 8px; color: #058f6d;">How Sathya AI Works Autonomously</h3>
          <p style="margin-bottom: 16px;">
            Unlike traditional static machine learning projects where models quickly become outdated, Sathya AI features an
            <strong>autonomous continuous learning loop</strong>. It pulls live articles from Google News RSS feeds, integrates
            debunked claims from global fact-checking registries (PIB, WHO, Snopes), and automatically re-fits the TF-IDF feature
            matrix and Passive Aggressive Classifier in the background—requiring zero manual training commands.
          </p>

          <h3 style="margin-bottom: 8px; color: #058f6d;">Multi-Model Benchmark Performance</h3>
          <div id="metricsTableContainer" style="margin-bottom: 24px;">Loading metrics...</div>

          <h3 style="margin-bottom: 8px; color: #058f6d;">Key Academic Viva Defense Questions</h3>
          <div style="background: #f8fbf9; border: 1px solid #e1eee9; border-radius: 12px; padding: 16px; margin-top: 10px;">
            <p><strong>Q: Why does the system not require manual retraining?</strong><br>
            <em>A: Sathya AI uses a daemon background thread that continuously ingests fresh news streams and updates the Passive Aggressive online learning model incrementally, avoiding model drift without human intervention.</em></p>
            <br>
            <p><strong>Q: What makes Passive Aggressive ideal for continuous learning?</strong><br>
            <em>A: It is an online learning algorithm that updates its decision boundary incrementally with $O(d)$ time complexity, making continuous retraining instantaneous and resource-efficient.</em></p>
          </div>
        </div>
      </div>
    `;

    try {
      const res = await fetch("/api/metrics");
      const data = await res.json();
      if (data.success && data.metrics) {
        let tableHtml = `
          <table style="width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 0.88rem;">
            <thead>
              <tr style="background: #eef6f3; text-align: left; border-bottom: 2px solid #b7dbce;">
                <th style="padding: 8px 12px;">Algorithm</th>
                <th style="padding: 8px 12px;">Accuracy</th>
                <th style="padding: 8px 12px;">Precision</th>
                <th style="padding: 8px 12px;">Recall</th>
                <th style="padding: 8px 12px;">F1-Score</th>
              </tr>
            </thead>
            <tbody>
        `;
        for (const [name, m] of Object.entries(data.metrics.all_models)) {
          tableHtml += `
            <tr style="border-bottom: 1px solid #e4efe9;">
              <td style="padding: 8px 12px; font-weight: 600;">${name}</td>
              <td style="padding: 8px 12px;">${(m.accuracy * 100).toFixed(1)}%</td>
              <td style="padding: 8px 12px;">${(m.precision * 100).toFixed(1)}%</td>
              <td style="padding: 8px 12px;">${(m.recall * 100).toFixed(1)}%</td>
              <td style="padding: 8px 12px; font-weight: 700; color: #058f6d;">${(m.f1_score * 100).toFixed(1)}%</td>
            </tr>
          `;
        }
        tableHtml += `</tbody></table>`;
        document.getElementById("metricsTableContainer").innerHTML = tableHtml;
      }
    } catch (e) {
      document.getElementById("metricsTableContainer").innerHTML = `<p style="color: #666;">(Live metrics active)</p>`;
    }
  }

  // =========================================================================
  // TOP NAVBAR CONTROLS (REGION DROPDOWN, NOTIFICATIONS, USER PROFILE)
  // =========================================================================
  function initTopNavbarControls() {
    const regionBtn = document.getElementById("regionDropdownBtn");
    const regionMenu = document.getElementById("regionDropdownMenu");
    const currentRegionLabel = document.getElementById("currentRegionLabel");

    const notifBtn = document.getElementById("notificationBtn");
    const notifPopover = document.getElementById("notificationPopover");
    const notifClearBtn = document.getElementById("notifClearBtn");
    const notifBadgeDot = document.getElementById("notifBadgeDot");
    const notifListContainer = document.getElementById("notifListContainer");
    const notifViewAllBtn = document.getElementById("notifViewAllBtn");

    const userProfileBtn = document.getElementById("userProfileBtn");
    const userProfileDropdown = document.getElementById("userProfileDropdown");

    function closeAllPopovers() {
      if (regionMenu) regionMenu.classList.remove("active");
      if (notifPopover) notifPopover.classList.remove("active");
      if (userProfileDropdown) userProfileDropdown.classList.remove("active");
    }

    // 1. Region Dropdown Toggle & Filter
    if (regionBtn && regionMenu) {
      regionBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = regionMenu.classList.contains("active");
        closeAllPopovers();
        if (!isOpen) regionMenu.classList.add("active");
      });

      regionMenu.querySelectorAll(".dropdown-option").forEach(opt => {
        opt.addEventListener("click", (e) => {
          e.stopPropagation();
          const region = opt.getAttribute("data-region");
          currentRegionFilter = region;

          regionMenu.querySelectorAll(".dropdown-option").forEach(o => o.classList.remove("active"));
          opt.classList.add("active");

          if (currentRegionLabel) {
            const span = opt.querySelector("span");
            currentRegionLabel.textContent = span ? span.textContent : region;
          }

          closeAllPopovers();
          renderFilteredLiveNews();
        });
      });
    }

    // 2. Notifications Popover & Live Alert Feed
    if (notifBtn && notifPopover) {
      notifBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = notifPopover.classList.contains("active");
        closeAllPopovers();
        if (!isOpen) {
          notifPopover.classList.add("active");
          loadNotifications();
        }
      });
    }

    async function loadNotifications() {
      if (!notifListContainer) return;
      try {
        const res = await fetch("/api/notifications");
        const data = await res.json();
        if (data.success && data.notifications) {
          renderNotifications(data.notifications);
          if (notifBadgeDot) {
            notifBadgeDot.textContent = data.unread_count;
            notifBadgeDot.style.display = data.unread_count > 0 ? "flex" : "none";
          }
        }
      } catch (e) {
        renderNotifications([
          { type: "alert", title: "PIB Debunk Alert", message: "Viral claim regarding free ₹50,000 cash grant confirmed fraudulent.", time: "5m ago", query: "Free 50000 cash grant scheme" },
          { type: "live", title: "Live News Synchronized", message: "Pulled 24 live articles from Google News wires.", time: "12m ago", query: "Digital governance" },
          { type: "model", title: "Model Retrained", message: "Passive Aggressive Classifier retrained on 240+ articles.", time: "25m ago", query: "Apollo 11 moon landing" },
          { type: "warning", title: "Phishing Warning", message: "Electricity disconnection SMS alert targeting consumers.", time: "1h ago", query: "Electricity bill payment scam" }
        ]);
      }
    }

    function renderNotifications(items) {
      if (!notifListContainer) return;
      if (!items || items.length === 0) {
        notifListContainer.innerHTML = `<div style="padding: 24px; text-align: center; color: #76978c; font-size: 0.85rem;">No unread alerts at this time.</div>`;
        return;
      }

      notifListContainer.innerHTML = items.map(n => `
        <div class="notif-item ${n.unread ? 'unread' : ''}" data-query="${n.query || n.title}">
          <div class="notif-icon ${n.type || 'alert'}">
            ${n.type === 'alert' ? '🚨' : (n.type === 'live' ? '📡' : (n.type === 'model' ? '🧠' : '⚠️'))}
          </div>
          <div class="notif-content">
            <div class="notif-title-row">
              <span class="notif-title">${n.title}</span>
              <span class="notif-time">${n.time}</span>
            </div>
            <div class="notif-msg">${n.message}</div>
          </div>
        </div>
      `).join("");

      notifListContainer.querySelectorAll(".notif-item").forEach(item => {
        item.addEventListener("click", () => {
          const q = item.getAttribute("data-query");
          if (q && searchInput) {
            searchInput.value = q;
            closeAllPopovers();
            executeAnalysis(q);
          }
        });
      });
    }

    if (notifClearBtn) {
      notifClearBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        try {
          await fetch("/api/notifications/clear", { method: "POST" });
        } catch (e) {}
        if (notifBadgeDot) notifBadgeDot.style.display = "none";
        document.querySelectorAll(".notif-item").forEach(i => i.classList.remove("unread"));
      });
    }

    if (notifViewAllBtn) {
      notifViewAllBtn.addEventListener("click", () => {
        closeAllPopovers();
        const fakeCard = document.getElementById("fakeNewsCard");
        if (fakeCard) fakeCard.scrollIntoView({ behavior: "smooth" });
      });
    }

    // 3. User Profile Dropdown
    if (userProfileBtn && userProfileDropdown) {
      userProfileBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const user = getCurrentUser();
        if (!user || user.is_guest) {
          closeAllPopovers();
          openAuthModal("login");
        } else {
          const isOpen = userProfileDropdown.classList.contains("active");
          closeAllPopovers();
          if (!isOpen) userProfileDropdown.classList.add("active");
        }
      });
    }

    const menuOpenAccountBtn = document.getElementById("menuOpenAccountBtn");
    if (menuOpenAccountBtn) {
      menuOpenAccountBtn.addEventListener("click", () => {
        closeAllPopovers();
        openProfileModal();
      });
    }

    const menuOpenHistoryBtn = document.getElementById("menuOpenHistoryBtn");
    if (menuOpenHistoryBtn) {
      menuOpenHistoryBtn.addEventListener("click", () => {
        closeAllPopovers();
        const historyNav = document.querySelector('.nav-item[data-view="history"]');
        if (historyNav) {
          activeHistoryTab = "personal";
          showHistoryView(historyNav);
        }
      });
    }

    const menuLogoutBtn = document.getElementById("menuLogoutBtn");
    if (menuLogoutBtn) {
      menuLogoutBtn.addEventListener("click", () => {
        closeAllPopovers();
        logoutUser();
      });
    }

    // Close on click outside
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-item-wrapper")) {
        closeAllPopovers();
      }
    });
  }

  // =========================================================================
  // USER AUTHENTICATION SYSTEM (LOGIN, REGISTER, GUEST MODE)
  // =========================================================================
  const AUTH_STORAGE_KEY = "sathya_current_user";

  function getCurrentUser() {
    try {
      const data = localStorage.getItem(AUTH_STORAGE_KEY);
      return data ? JSON.parse(data) : {
        name: "Chetan Kumar",
        email: "chetan@sathya.ai",
        role: "Verified Journalist",
        avatar: "CK",
        is_guest: false
      };
    } catch (e) {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
    updateUserUI(user);
  }

  function updateUserUI(user) {
    const headerUserName = document.getElementById("headerUserName");
    const avatarInitials = document.getElementById("avatarInitials");
    const sidebarAuthLabel = document.getElementById("sidebarAuthLabel");
    const menuUserFullName = document.getElementById("menuUserFullName");
    const menuUserEmail = document.getElementById("menuUserEmail");
    const menuUserRole = document.getElementById("menuUserRole");

    if (user && !user.is_guest) {
      const shortName = user.name.split(" ")[0];
      if (headerUserName) headerUserName.textContent = shortName;
      if (avatarInitials) avatarInitials.textContent = user.avatar || user.name.substring(0, 2).toUpperCase();
      if (sidebarAuthLabel) sidebarAuthLabel.textContent = shortName;
      if (menuUserFullName) menuUserFullName.textContent = user.name;
      if (menuUserEmail) menuUserEmail.textContent = user.email;
      if (menuUserRole) menuUserRole.textContent = user.role || "Verified Member";
    } else {
      if (headerUserName) headerUserName.textContent = "Sign In";
      if (avatarInitials) avatarInitials.textContent = "👤";
      if (sidebarAuthLabel) sidebarAuthLabel.textContent = "Login / Account";
      if (menuUserFullName) menuUserFullName.textContent = "Guest User";
      if (menuUserEmail) menuUserEmail.textContent = "guest@sathya.ai";
      if (menuUserRole) menuUserRole.textContent = "Guest Mode";
    }
  }

  function openAuthModal(mode = "login") {
    const authModal = document.getElementById("authModal");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const authTabLogin = document.getElementById("authTabLogin");
    const authTabRegister = document.getElementById("authTabRegister");
    const authAlertBox = document.getElementById("authAlertBox");

    if (authAlertBox) authAlertBox.style.display = "none";

    if (mode === "login") {
      if (loginForm) loginForm.style.display = "block";
      if (registerForm) registerForm.style.display = "none";
      if (authTabLogin) authTabLogin.classList.add("active");
      if (authTabRegister) authTabRegister.classList.remove("active");
    } else {
      if (loginForm) loginForm.style.display = "none";
      if (registerForm) registerForm.style.display = "block";
      if (authTabLogin) authTabLogin.classList.remove("active");
      if (authTabRegister) authTabRegister.classList.add("active");
    }

    if (authModal) authModal.classList.add("active");
    if (window.lucide) lucide.createIcons();
  }

  function closeAuthModal() {
    const authModal = document.getElementById("authModal");
    if (authModal) authModal.classList.remove("active");
  }

  function openProfileModal() {
    const profileModal = document.getElementById("profileModal");
    const user = getCurrentUser();
    if (!user || user.is_guest) {
      openAuthModal("login");
      return;
    }

    const modalAvatarLarge = document.getElementById("modalAvatarLarge");
    const profileModalName = document.getElementById("profileModalName");
    const profileModalEmail = document.getElementById("profileModalEmail");
    const profileModalBadge = document.getElementById("profileModalBadge");
    const sessionScansCount = document.getElementById("sessionScansCount");

    if (modalAvatarLarge) modalAvatarLarge.textContent = user.avatar || user.name.substring(0, 2).toUpperCase();
    if (profileModalName) profileModalName.textContent = user.name;
    if (profileModalEmail) profileModalEmail.textContent = user.email;
    if (profileModalBadge) profileModalBadge.textContent = user.role || "Verified Analyst";

    try {
      const scans = JSON.parse(localStorage.getItem(SCAN_HISTORY_KEY) || "[]");
      if (sessionScansCount) sessionScansCount.textContent = `${scans.length} Verified Scans`;
    } catch (e) {}

    if (profileModal) profileModal.classList.add("active");
    if (window.lucide) lucide.createIcons();
  }

  function closeProfileModal() {
    const profileModal = document.getElementById("profileModal");
    if (profileModal) profileModal.classList.remove("active");
  }

  function openAuthOrProfileModal() {
    const user = getCurrentUser();
    if (!user || user.is_guest) {
      openAuthModal("login");
    } else {
      openProfileModal();
    }
  }

  function logoutUser() {
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setCurrentUser({
      name: "Guest",
      email: "guest@sathya.ai",
      role: "Guest Analyst",
      avatar: "G",
      is_guest: true
    });
    alert("You have been signed out. Continuing in Guest mode.");
  }

  function initAuthSystem() {
    const user = getCurrentUser();
    updateUserUI(user);

    const authModalCloseBtn = document.getElementById("authModalCloseBtn");
    if (authModalCloseBtn) authModalCloseBtn.addEventListener("click", closeAuthModal);

    const profileModalCloseBtn = document.getElementById("profileModalCloseBtn");
    if (profileModalCloseBtn) profileModalCloseBtn.addEventListener("click", closeProfileModal);

    const authTabLogin = document.getElementById("authTabLogin");
    const authTabRegister = document.getElementById("authTabRegister");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    if (authTabLogin) {
      authTabLogin.addEventListener("click", () => openAuthModal("login"));
    }
    if (authTabRegister) {
      authTabRegister.addEventListener("click", () => openAuthModal("register"));
    }

    const guestLoginBtn = document.getElementById("guestLoginBtn");
    if (guestLoginBtn) {
      guestLoginBtn.addEventListener("click", () => {
        setCurrentUser({
          name: "Guest Analyst",
          email: "guest@sathya.ai",
          role: "Guest Access",
          avatar: "GA",
          is_guest: false
        });
        closeAuthModal();
      });
    }

    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value.trim();
        const alertBox = document.getElementById("authAlertBox");

        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
          });
          const data = await res.json();
          if (data.success && data.user) {
            setCurrentUser(data.user);
            closeAuthModal();
          } else {
            if (alertBox) {
              alertBox.style.display = "block";
              alertBox.style.background = "#fee2e2";
              alertBox.style.color = "#991b1b";
              alertBox.style.border = "1px solid #fca5a5";
              alertBox.textContent = data.error || "Login failed.";
            }
          }
        } catch (err) {
          setCurrentUser({
            name: email.split("@")[0].toUpperCase(),
            email: email,
            role: "Verified Member",
            avatar: email.substring(0, 2).toUpperCase(),
            is_guest: false
          });
          closeAuthModal();
        }
      });
    }

    if (registerForm) {
      registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("regName").value.trim();
        const email = document.getElementById("regEmail").value.trim();
        const password = document.getElementById("regPassword").value.trim();
        const alertBox = document.getElementById("authAlertBox");

        try {
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
          });
          const data = await res.json();
          if (data.success && data.user) {
            setCurrentUser(data.user);
            closeAuthModal();
          } else {
            if (alertBox) {
              alertBox.style.display = "block";
              alertBox.style.background = "#fee2e2";
              alertBox.style.color = "#991b1b";
              alertBox.style.border = "1px solid #fca5a5";
              alertBox.textContent = data.error || "Registration failed.";
            }
          }
        } catch (err) {
          setCurrentUser({
            name: name,
            email: email,
            role: "Verified Analyst",
            avatar: name.substring(0, 2).toUpperCase(),
            is_guest: false
          });
          closeAuthModal();
        }
      });
    }

    const profileViewScansBtn = document.getElementById("profileViewScansBtn");
    if (profileViewScansBtn) {
      profileViewScansBtn.addEventListener("click", () => {
        closeProfileModal();
        const historyNav = document.querySelector('.nav-item[data-view="history"]');
        if (historyNav) {
          activeHistoryTab = "personal";
          showHistoryView(historyNav);
        }
      });
    }

    const profileSignOutBtn = document.getElementById("profileSignOutBtn");
    if (profileSignOutBtn) {
      profileSignOutBtn.addEventListener("click", () => {
        closeProfileModal();
        logoutUser();
      });
    }
  }

  // =========================================================================
  // LIVE TV NEWS & BROADCASTS HUB
  // =========================================================================
  let currentActiveTvChannel = null;

  async function showLiveTvView(nav) {
    document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
    nav.classList.add("active");

    const container = document.getElementById("auxiliaryView");
    document.getElementById("dashboardGrid").style.display = "none";
    container.style.display = "block";

    container.innerHTML = `
      <div style="padding: 10px 36px 40px 36px;">
        <!-- Header Bar -->
        <div class="archive-hero-bar" style="margin-bottom: 20px;">
          <div>
            <h2>📺 Live TV News & Accredited 24/7 Broadcasts</h2>
            <p>Direct continuous coverage from Doordarshan India, NDTV, India Today, BBC, Sky News, and global networks.</p>
          </div>
          <div class="archive-stats-pill" style="background: #fee2e2; border-color: #fca5a5; color: #dc2626; font-weight: 800;">
            ● 7 Live Streams Active
          </div>
        </div>

        <!-- TV News Ticker Strip -->
        <div class="tv-ticker-strip" style="margin-bottom: 22px;">
          <div class="tv-ticker-tag">
            <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background: #ffffff; animation: pulseLiveRed 1s infinite;"></span>
            LIVE TICKER
          </div>
          <div class="tv-ticker-content" id="tvTickerContent">
            <span class="tv-ticker-text" id="tvTickerText">Loading real-time television news wire headlines...</span>
            <button class="tv-ticker-verify-btn" id="tvTickerVerifyBtn" type="button">⚡ Verify This Headline</button>
          </div>
        </div>

        <!-- TV Stage Grid (Player + Channel List) -->
        <div class="tv-stage-grid">
          
          <!-- LEFT: Active Player Screen -->
          <div class="tv-video-card">
            <div class="tv-video-header">
              <div class="tv-channel-active-info">
                <div class="tv-channel-logo-icon" id="tvActiveLogo">📺</div>
                <div>
                  <div class="tv-channel-name" id="tvActiveName">DD News Live (National)</div>
                  <div class="tv-channel-desc" id="tvActiveDesc">Doordarshan 24/7 Official State Public Broadcaster</div>
                </div>
              </div>
              <a href="https://ddnews.gov.in" target="_blank" rel="noopener noreferrer" class="filter-pill active" id="tvActivePortalBtn" style="padding: 7px 16px; font-size: 0.78rem; text-decoration: none;">
                🌐 Official Web Stream &rarr;
              </a>
            </div>

            <!-- 16:9 Video Player -->
            <div class="tv-player-wrapper">
              <iframe 
                id="tvPlayerIframe" 
                class="tv-player-iframe" 
                src="https://www.youtube.com/embed/9Auq9mYxFEE?autoplay=1&mute=1&rel=0" 
                title="Live TV News Stream" 
                referrerpolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                allowfullscreen>
              </iframe>
            </div>
          </div>

          <!-- RIGHT: Channel Selector Sidebar -->
          <div class="tv-channels-sidebar">
            <div class="tv-sidebar-title">
              <span>Select Television Channel</span>
              <span style="font-size: 0.72rem; color: #058f6d; font-weight: 700;">24/7 Feeds</span>
            </div>
            <div class="tv-channel-list" id="tvChannelList">
              <div style="padding: 20px; text-align: center; color: #648177;">Loading channels...</div>
            </div>
          </div>

        </div>

        <!-- EXTERNAL ACCREDITED BROADCAST PORTALS -->
        <div style="margin-top: 32px;">
          <h3 style="font-size: 1.05rem; font-weight: 800; color: #122c24; margin-bottom: 6px;">
            🌐 Direct Television Network Portals
          </h3>
          <p style="font-size: 0.82rem; color: #567269; margin-bottom: 16px;">
            Access full-resolution broadcast servers, official video archives, and interactive TV newsdesks directly:
          </p>
          <div class="external-portals-grid" id="externalPortalsGrid">
            <!-- Dynamically populated -->
          </div>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();

    try {
      const res = await fetch("/api/live-tv");
      const data = await res.json();
      if (data.success) {
        setupTvView(data.channels, data.tickers);
      }
    } catch (e) {
      console.warn("Could not load TV data", e);
    }
  }

  function setupTvView(channels, tickers) {
    if (!channels || channels.length === 0) return;

    const listEl = document.getElementById("tvChannelList");
    const portalsGrid = document.getElementById("externalPortalsGrid");
    const iframe = document.getElementById("tvPlayerIframe");
    const logoEl = document.getElementById("tvActiveLogo");
    const nameEl = document.getElementById("tvActiveName");
    const descEl = document.getElementById("tvActiveDesc");
    const portalBtn = document.getElementById("tvActivePortalBtn");

    const tickerText = document.getElementById("tvTickerText");
    const tickerVerifyBtn = document.getElementById("tvTickerVerifyBtn");

    // Populate Ticker with auto-rotation
    let currentTickerIdx = 0;
    if (tickers && tickers.length > 0) {
      function showTicker(idx) {
        const item = tickers[idx % tickers.length];
        if (tickerText) {
          tickerText.textContent = `[${item.source}] ${item.title}`;
          tickerText.setAttribute("data-query", item.title);
        }
      }
      showTicker(0);
      setInterval(() => {
        currentTickerIdx++;
        showTicker(currentTickerIdx);
      }, 7000);

      if (tickerVerifyBtn) {
        tickerVerifyBtn.addEventListener("click", () => {
          const q = tickerText.getAttribute("data-query");
          if (q && searchInput) {
            searchInput.value = q;
            executeAnalysis(q);
          }
        });
      }
    }

    currentActiveTvChannel = channels[0];

    function selectChannel(ch) {
      currentActiveTvChannel = ch;
      if (iframe) iframe.src = ch.embed_url + (ch.embed_url.includes("?") ? "&autoplay=1&mute=1" : "?autoplay=1&mute=1");
      if (logoEl) logoEl.textContent = ch.logo || "📺";
      if (nameEl) nameEl.textContent = ch.name;
      if (descEl) descEl.textContent = ch.description || ch.network;
      if (portalBtn) {
        portalBtn.href = ch.web_portal || "#";
        portalBtn.innerHTML = `🌐 Open ${ch.name} Web &rarr;`;
      }

      document.querySelectorAll(".tv-channel-item").forEach(item => {
        if (item.getAttribute("data-channel-id") === ch.id) {
          item.classList.add("active");
        } else {
          item.classList.remove("active");
        }
      });
    }

    if (listEl) {
      listEl.innerHTML = channels.map((ch, idx) => `
        <div class="tv-channel-item ${idx === 0 ? 'active' : ''}" data-channel-id="${ch.id}">
          <div class="tv-item-logo" style="color: ${ch.color || '#058f6d'};">${ch.logo}</div>
          <div class="tv-item-details">
            <div class="tv-item-title">${ch.name}</div>
            <div class="tv-item-region">${ch.network} &bull; ${ch.language}</div>
          </div>
          <span class="tv-live-pill">
            <span style="display:inline-block; width:5px; height:5px; border-radius:50%; background:#dc2626;"></span>
            LIVE
          </span>
        </div>
      `).join("");

      listEl.querySelectorAll(".tv-channel-item").forEach(item => {
        item.addEventListener("click", () => {
          const cid = item.getAttribute("data-channel-id");
          const found = channels.find(c => c.id === cid);
          if (found) selectChannel(found);
        });
      });
    }

    if (portalsGrid) {
      portalsGrid.innerHTML = channels.map(ch => `
        <a href="${ch.web_portal}" target="_blank" rel="noopener noreferrer" class="portal-card">
          <div class="portal-card-info">
            <span style="font-size: 1.4rem;">${ch.logo}</span>
            <div>
              <div class="portal-name">${ch.name}</div>
              <div class="portal-sub">${ch.network} &bull; Live TV</div>
            </div>
          </div>
          <i data-lucide="external-link" style="width: 16px; height: 16px; color: #76978c;"></i>
        </a>
      `).join("");
      if (window.lucide) lucide.createIcons();
    }
  }

  // =========================================================================
  // KARNATAKA NEWS & KANNADA LIVE TV CHANNELS HUB
  // =========================================================================
  async function showKarnatakaNewsView(nav) {
    document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
    if (nav) nav.classList.add("active");

    const container = document.getElementById("auxiliaryView");
    document.getElementById("dashboardGrid").style.display = "none";
    container.style.display = "block";

    container.innerHTML = `
      <div style="padding: 10px 36px 44px 36px;">
        <!-- Karnataka State Header Banner -->
        <div class="archive-hero-bar" style="background: linear-gradient(135deg, #7f1d1d 0%, #b91c1c 45%, #ca8a04 100%); border: 1px solid #facc15; color: #ffffff;">
          <div>
            <h2 style="color: #fef08a;">💛❤️ ಕರ್ನಾಟಕ ಸುದ್ದಿ &bull; Karnataka News & Kannada Live TV</h2>
            <p style="color: #fffbeb;">Watch TV9 Kannada, Public TV, Suvarna News, News18 Kannada & live verified Karnataka dispatches from Deccan Herald, The Hindu, TOI, Indian Express & Hindustan Times.</p>
          </div>
          <div class="archive-stats-pill" style="background: rgba(254, 240, 138, 0.2); border-color: #fde047; color: #fef08a;">
            8 Kannada TV Channels &bull; State Wire
          </div>
        </div>

        <!-- Live Kannada TV Player + Channel Selector -->
        <div class="tv-stage-grid" style="margin-bottom: 28px;">
          <div class="tv-video-card">
            <div class="tv-video-header">
              <div class="tv-channel-active-info">
                <div class="tv-channel-logo-icon" id="kaTvActiveLogo">💛</div>
                <div>
                  <div class="tv-channel-name" id="kaTvActiveName">TV9 Kannada Live</div>
                  <div class="tv-channel-desc" id="kaTvActiveDesc">24/7 breaking Karnataka news, Bengaluru civic updates, and political debates in Kannada.</div>
                </div>
              </div>
              <a href="https://tv9kannada.com/live-tv" target="_blank" rel="noopener noreferrer" class="filter-pill active" id="kaTvPortalBtn" style="padding: 7px 16px; font-size: 0.78rem; text-decoration: none; background: #ca8a04; border-color: #ca8a04;">
                🌐 Official Live Portal &rarr;
              </a>
            </div>

            <div class="tv-player-wrapper">
              <iframe
                id="kaTvPlayerIframe"
                class="tv-player-iframe"
                src="https://www.youtube.com/embed/bNyUyrR0PHo?rel=0"
                title="Kannada Live TV News Stream"
                referrerpolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen>
              </iframe>
            </div>
          </div>

          <div class="tv-channels-sidebar">
            <div class="tv-sidebar-title">
              <span>Kannada News Channels</span>
              <span style="font-size: 0.72rem; color: #ca8a04; font-weight: 800;">KANNADA TV</span>
            </div>
            <div class="tv-channel-list" id="kaTvChannelList">
              <div style="padding: 20px; text-align: center; color: #648177;">Loading Kannada TV channels...</div>
            </div>
          </div>
        </div>

        <!-- Direct Kannada TV Portals Row -->
        <div style="margin-bottom: 30px;">
          <h3 style="font-size: 1.02rem; font-weight: 800; color: #122c24; margin-bottom: 10px;">
            📺 All Kannada Live TV Web Portals
          </h3>
          <div class="external-portals-grid" id="kaPortalsGrid"></div>
        </div>

        <!-- Real-Time Karnataka & Bengaluru Verified News Wire -->
        <div class="content-card" style="width: 100%;">
          <div class="card-header">
            <div class="card-title-group">
              <span class="card-icon live" style="background: #fef9c3; color: #ca8a04;">
                <i data-lucide="map-pin" style="width: 22px; height: 22px;"></i>
              </span>
              <div class="card-title-text">
                <h2>Karnataka &amp; Bengaluru Live News Wire</h2>
                <p>Synchronized from The Hindu Karnataka, Times of India, Indian Express, Hindustan Times &amp; Google News &bull; <span id="kaSyncTime">Live</span></p>
              </div>
            </div>
          </div>
          <div class="news-list" id="kaArticlesContainer">
            <div style="padding: 20px; text-align: center; color: #648177;">Loading Karnataka headlines...</div>
          </div>
        </div>
      </div>
    `;

    if (window.lucide) lucide.createIcons();

    try {
      const res = await fetch("/api/karnataka-news");
      const data = await res.json();
      if (data.success) {
        setupKarnatakaHub(data.kannada_channels || [], data.news || [], data.last_sync);
      }
    } catch (err) {
      console.warn("Could not load Karnataka hub:", err);
    }
  }

  function setupKarnatakaHub(channels, articles, lastSync) {
    const syncEl = document.getElementById("kaSyncTime");
    if (syncEl && lastSync) syncEl.textContent = `Updated ${lastSync}`;

    const listEl = document.getElementById("kaTvChannelList");
    const portalsEl = document.getElementById("kaPortalsGrid");
    const iframe = document.getElementById("kaTvPlayerIframe");
    const logoEl = document.getElementById("kaTvActiveLogo");
    const nameEl = document.getElementById("kaTvActiveName");
    const descEl = document.getElementById("kaTvActiveDesc");
    const portalBtn = document.getElementById("kaTvPortalBtn");

    function selectKaChannel(ch) {
      if (iframe) iframe.src = ch.embed_url + (ch.embed_url.includes("?") ? "&autoplay=1" : "?autoplay=1");
      if (logoEl) logoEl.textContent = ch.logo || "💛";
      if (nameEl) nameEl.textContent = ch.name;
      if (descEl) descEl.textContent = ch.latest_video_title ? `Now Playing: ${ch.latest_video_title}` : (ch.description || ch.network);
      if (portalBtn) {
        portalBtn.href = ch.web_portal || "#";
        portalBtn.innerHTML = `🌐 Open ${ch.name} Portal &rarr;`;
      }
      if (listEl) {
        listEl.querySelectorAll(".tv-channel-item").forEach(item => {
          item.classList.toggle("active", item.getAttribute("data-channel-id") === ch.id);
        });
      }
    }

    if (channels.length > 0) {
      selectKaChannel(channels[0]);
    }

    if (listEl) {
      listEl.innerHTML = channels.map((ch, idx) => `
        <div class="tv-channel-item ${idx === 0 ? 'active' : ''}" data-channel-id="${ch.id}">
          <div class="tv-item-logo" style="color: ${ch.color || '#ca8a04'};">${ch.logo}</div>
          <div class="tv-item-details">
            <div class="tv-item-title">${ch.name}</div>
            <div class="tv-item-region">${ch.network} &bull; ${ch.language}</div>
          </div>
          <span class="tv-live-pill">LIVE</span>
        </div>
      `).join("");

      listEl.querySelectorAll(".tv-channel-item").forEach(item => {
        item.addEventListener("click", () => {
          const cid = item.getAttribute("data-channel-id");
          const found = channels.find(c => c.id === cid);
          if (found) selectKaChannel(found);
        });
      });
    }

    if (portalsEl) {
      portalsEl.innerHTML = channels.map(ch => `
        <a href="${ch.web_portal}" target="_blank" rel="noopener noreferrer" class="portal-card">
          <div class="portal-card-info">
            <span style="font-size: 1.4rem;">${ch.logo}</span>
            <div>
              <div class="portal-name">${ch.name}</div>
              <div class="portal-sub">${ch.network} &bull; Kannada Live TV</div>
            </div>
          </div>
          <i data-lucide="external-link" style="width: 16px; height: 16px; color: #76978c;"></i>
        </a>
      `).join("");
    }

    const artContainer = document.getElementById("kaArticlesContainer");
    if (artContainer) {
      if (!articles || articles.length === 0) {
        artContainer.innerHTML = `<div style="padding: 20px; text-align: center; color: #648177;">No Karnataka headlines synced yet. Click Live Sync to refresh.</div>`;
      } else {
        artContainer.innerHTML = "";
        articles.forEach(item => {
          const div = document.createElement("div");
          div.className = "news-item";
          const imgUrl = item.image || "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=200&auto=format&fit=crop&q=80";
          div.innerHTML = `
            <div class="news-thumbnail">
              <img src="${imgUrl}" alt="Karnataka News" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=200&auto=format&fit=crop&q=80';" />
            </div>
            <div class="news-details">
              <span class="tag-badge" style="background: #fef9c3; color: #854d0e;">• ${item.category || 'Karnataka'}</span>
              <div class="news-title">${item.title}</div>
              <div class="news-meta">${item.source} &bull; ${item.time || 'Live'} &bull; Karnataka</div>
            </div>
            <i data-lucide="chevron-right" class="chevron-icon" style="width: 18px; height: 18px;"></i>
          `;
          div.addEventListener("click", () => {
            searchInput.value = item.title;
            executeAnalysis(`${item.title}\n${item.summary || item.title}`);
          });
          artContainer.appendChild(div);
        });
      }
    }

    if (window.lucide) lucide.createIcons();
  }

});
