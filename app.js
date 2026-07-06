// PromptCraft AI - Workspace Application Controller

// --- STATE MANAGEMENT ---
const state = {
  activeTab: 'improve',
  apiKey: '',
  selectedModel: 'gemini-2.5-flash',
  temperature: 0.7,
  activePrompt: '',
  lastResponse: '',
  variables: {},
  history: [],
  templates: [
    {
      id: 'code-review',
      title: 'Expert Code Reviewer',
      desc: 'Performs a comprehensive security, readability, and performance code review.',
      category: 'coding',
      prompt: 'Act as a Senior Principal Engineer. Analyze the following code written in [language] for bugs, security vulnerabilities, performance bottlenecks, and style issues:\n\n[code]\n\nProvide the review structured in three parts: 1. Summary of findings, 2. Line-by-line detailed recommendations, 3. Optimized refactored version of the code.'
    },
    {
      id: 'sql-optimize',
      title: 'SQL Query Optimizer',
      desc: 'Explains query execution plans and suggests index and structural optimizations.',
      category: 'analysis',
      prompt: 'You are an expert Database Administrator. Optimize the following SQL query designed for [database_type] database:\n\n```sql\n[query]\n```\n\nExplain what indexing, join orders, or subquery optimizations can be applied. Provide the optimized query and a list of performance tips.'
    },
    {
      id: 'marketing-copy',
      title: 'High-Converting Copywriter',
      desc: 'Creates landing page copy following frameworks like AIDA or PAS.',
      category: 'marketing',
      prompt: 'Act as a copywriter specializing in direct response marketing. Write landing page copy for a new product called [product_name] which solves the problem: [pain_point].\n\nUse the [framework] framework (e.g. AIDA - Attention, Interest, Desire, Action). The target audience is [target_audience] and the tone of voice should be [tone].'
    },
    {
      id: 'blog-outline',
      title: 'SEO Blog Post Architect',
      desc: 'Generates detailed outlines optimized for search rankings.',
      category: 'writing',
      prompt: 'Generate a comprehensive SEO-optimized blog post outline for the topic: "[topic]".\n\nTarget keywords to include: [keywords].\nTarget search intent: [search_intent].\nInclude a meta title, meta description, and 3 suggested FAQs in the outline.'
    },
    {
      id: 'creative-tutor',
      title: 'Socratic Concept Explainer',
      desc: 'Explains complex topics step-by-step using analogies.',
      category: 'writing',
      prompt: 'Explain the concept of [concept] using a clear, intuitive analogy suitable for a [audience_level] level student.\n\nAfter explaining, write 3 quick concept-check questions to test understanding in a Socratic tutoring style.'
    }
  ]
};

// --- DOM ELEMENTS ---
const elements = {
  navItems: document.querySelectorAll('.nav-item:not(.settings-trigger)'),
  settingsTriggers: document.querySelectorAll('.settings-trigger'),
  settingsModal: document.getElementById('settingsModal'),
  settingsCloseBtn: document.getElementById('settingsCloseBtn'),
  settingsCancelBtn: document.getElementById('settingsCancelBtn'),
  settingsSaveBtn: document.getElementById('settingsSaveBtn'),
  apiKeyInput: document.getElementById('apiKeyInput'),
  apiModelSelect: document.getElementById('apiModelSelect'),
  apiStatusBadge: document.getElementById('apiStatusBadge'),
  
  currentTabTitle: document.getElementById('currentTabTitle'),
  currentTabDesc: document.getElementById('currentTabDesc'),
  promptInput: document.getElementById('promptInput'),
  charCount: document.getElementById('charCount'),
  clearInputBtn: document.getElementById('clearInputBtn'),
  actionBtn: document.getElementById('actionBtn'),
  actionBtnText: document.getElementById('actionBtnText'),
  
  // Controls sections
  controlsImprove: document.getElementById('controls-improve'),
  controlsExplain: document.getElementById('controls-explain'),
  controlsConvert: document.getElementById('controls-convert'),
  controlsTemplates: document.getElementById('controls-templates'),
  controlsPlayground: document.getElementById('controls-playground'),
  modifiersSection: document.getElementById('modifiersSection'),
  
  // Parameters
  improveTargetModel: document.getElementById('improveTargetModel'),
  improveTone: document.getElementById('improveTone'),
  temperatureSlider: document.getElementById('temperatureSlider'),
  tempValue: document.getElementById('tempValue'),
  sourcePlatform: document.getElementById('sourcePlatform'),
  targetPlatform: document.getElementById('targetPlatform'),
  templatesGrid: document.getElementById('templatesGrid'),
  
  // Output sections
  outputPanelTitle: document.getElementById('outputPanelTitle'),
  outputActions: document.getElementById('outputActions'),
  copyOutputBtn: document.getElementById('copyOutputBtn'),
  favoriteOutputBtn: document.getElementById('favoriteOutputBtn'),
  runInPlaygroundBtn: document.getElementById('runInPlaygroundBtn'),
  
  variablesCard: document.getElementById('variablesCard'),
  variablesInputsList: document.getElementById('variablesInputsList'),
  diffTabs: document.getElementById('diffTabs'),
  outputLoader: document.getElementById('outputLoader'),
  outputViewport: document.getElementById('outputViewport'),
  outputEmptyState: document.getElementById('outputEmptyState'),
  outputData: document.getElementById('outputData'),
  diffViewport: document.getElementById('diffViewport'),
  
  compiledPreviewPanel: document.getElementById('compiledPreviewPanel'),
  compiledPreviewText: document.getElementById('compiledPreviewText'),
  copyCompiledPreviewBtn: document.getElementById('copyCompiledPreviewBtn'),
  
  // History workspace
  historyWorkspace: document.getElementById('historyWorkspace'),
  workbenchGrid: document.querySelector('.workbench-grid'),
  historySearchInput: document.getElementById('historySearchInput'),
  btnFilterAll: document.getElementById('btnFilterAll'),
  btnFilterFavorites: document.getElementById('btnFilterFavorites'),
  btnClearHistoryBtn: document.getElementById('btnClearHistoryBtn'),
  historyListContainer: document.getElementById('historyListContainer'),
  
  toastContainer: document.getElementById('toastContainer')
};

// --- INITIALIZATION ---
function init() {
  loadSettings();
  loadHistory();
  setupEventListeners();
  renderTemplates();
  updateAPIStatus();
  parseVariables();
  
  // Set default sliders values
  if (elements.temperatureSlider) {
    elements.temperatureSlider.addEventListener('input', (e) => {
      elements.tempValue.textContent = e.target.value;
      state.temperature = parseFloat(e.target.value);
    });
  }
}

// --- LOCAL STORAGE HANDLING ---
function loadSettings() {
  state.apiKey = localStorage.getItem('promptcraft_api_key') || '';
  state.selectedModel = localStorage.getItem('promptcraft_model') || 'gemini-2.5-flash';
  
  elements.apiKeyInput.value = state.apiKey;
  elements.apiModelSelect.value = state.selectedModel;
}

function saveSettings() {
  state.apiKey = elements.apiKeyInput.value.trim();
  state.selectedModel = elements.apiModelSelect.value;
  
  localStorage.setItem('promptcraft_api_key', state.apiKey);
  localStorage.setItem('promptcraft_model', state.selectedModel);
  
  updateAPIStatus();
  showToast('API Configuration saved successfully!', 'success');
  elements.settingsModal.classList.add('hidden');
}

function updateAPIStatus() {
  const badge = elements.apiStatusBadge;
  const indicator = badge.querySelector('.status-indicator');
  const text = badge.querySelector('.status-text');
  
  if (state.apiKey) {
    indicator.className = 'status-indicator success';
    text.textContent = 'API Connected';
  } else {
    indicator.className = 'status-indicator error';
    text.textContent = 'API Key Missing';
  }
}

function loadHistory() {
  const localHistory = localStorage.getItem('promptcraft_history');
  state.history = localHistory ? JSON.parse(localHistory) : [];
}

function saveHistory() {
  localStorage.setItem('promptcraft_history', JSON.stringify(state.history));
}

// --- TOAST NOTIFICATIONS ---
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ'}</span>
    <p>${message}</p>
  `;
  
  elements.toastContainer.appendChild(toast);
  
  // Remove toast after animation finishes (3 seconds total)
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// --- NAVIGATION & TABS ---
elements.navItems.forEach(item => {
  item.addEventListener('click', () => {
    const tabName = item.getAttribute('data-tab');
    switchTab(tabName);
    
    // Manage active visual state
    elements.navItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');
  });
});

function switchTab(tabName) {
  state.activeTab = tabName;
  
  // Reset outputs & views
  elements.outputData.classList.add('hidden');
  elements.diffViewport.classList.add('hidden');
  elements.diffTabs.classList.add('hidden');
  elements.outputEmptyState.classList.remove('hidden');
  elements.compiledPreviewPanel.classList.add('hidden');
  
  // Toggle Visibility of Control Panels
  elements.controlsImprove.classList.add('hidden');
  elements.controlsExplain.classList.add('hidden');
  elements.controlsConvert.classList.add('hidden');
  elements.controlsTemplates.classList.add('hidden');
  elements.controlsPlayground.classList.add('hidden');
  
  // Reset modifiers visibility (hidden in history, template modes, active in improve/convert/explain)
  elements.modifiersSection.classList.remove('hidden');
  
  // Show history workspace or normal workspace grid
  if (tabName === 'history') {
    elements.historyWorkspace.classList.remove('hidden');
    elements.workbenchGrid.classList.add('hidden');
    renderHistory();
  } else {
    elements.historyWorkspace.classList.add('hidden');
    elements.workbenchGrid.classList.remove('hidden');
  }

  // Configure tab details
  switch (tabName) {
    case 'improve':
      elements.currentTabTitle.textContent = 'Improve Prompt';
      elements.currentTabDesc.textContent = 'Transform raw ideas and drafts into structured, high-performing prompts.';
      elements.controlsImprove.classList.remove('hidden');
      elements.actionBtnText.textContent = 'Polish Prompt';
      elements.promptInput.placeholder = 'Enter your prompt draft here. Use placeholders like [topic] or {{variable}} for dynamic user inputs...';
      break;
    case 'explain':
      elements.currentTabTitle.textContent = 'Explain Prompt';
      elements.currentTabDesc.textContent = 'Analyze prompt structures, identify strengths, and flag vulnerabilities.';
      elements.controlsExplain.classList.remove('hidden');
      elements.actionBtnText.textContent = 'Analyze Prompt';
      elements.promptInput.placeholder = 'Enter a prompt to inspect and break down its structural mechanics...';
      break;
    case 'convert':
      elements.currentTabTitle.textContent = 'Convert Platform';
      elements.currentTabDesc.textContent = 'Translate prompt formats between ChatGPT, Gemini, Claude, and Midjourney.';
      elements.controlsConvert.classList.remove('hidden');
      elements.actionBtnText.textContent = 'Translate Prompt';
      elements.promptInput.placeholder = 'Enter prompt to translate, then select the target platform below...';
      break;
    case 'templates':
      elements.currentTabTitle.textContent = 'Prompt Templates';
      elements.currentTabDesc.textContent = 'Select standard industry templates or generate customized layouts.';
      elements.controlsTemplates.classList.remove('hidden');
      elements.actionBtnText.textContent = 'Load Selected Template';
      elements.promptInput.placeholder = 'Select a template below to load, or use variables to configure...';
      elements.modifiersSection.classList.add('hidden');
      break;
    case 'playground':
      elements.currentTabTitle.textContent = 'Interactive Playground';
      elements.currentTabDesc.textContent = 'Test your compiled prompts in real-time and inspect output performance.';
      elements.controlsPlayground.classList.remove('hidden');
      elements.actionBtnText.textContent = 'Run Prompt';
      elements.promptInput.placeholder = 'Compose a prompt with variables (e.g. "Draft an article about [topic]") to trigger variables input, then run.';
      break;
  }
  
  parseVariables();
}

// --- TEMPLATES RENDERER ---
function renderTemplates(category = 'all') {
  elements.templatesGrid.innerHTML = '';
  const filtered = category === 'all' 
    ? state.templates 
    : state.templates.filter(t => t.category === category);
    
  filtered.forEach(template => {
    const card = document.createElement('div');
    card.className = 'template-card';
    card.setAttribute('data-id', template.id);
    card.innerHTML = `
      <h4>${template.title}</h4>
      <p>${template.desc}</p>
      <div class="template-tags">
        <span class="tag">${template.category}</span>
      </div>
    `;
    card.addEventListener('click', () => {
      loadTemplateToCanvas(template);
    });
    elements.templatesGrid.appendChild(card);
  });
}

// Category filter handlers
document.querySelectorAll('.btn-category').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.btn-category').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTemplates(btn.getAttribute('data-category'));
  });
});

function loadTemplateToCanvas(template) {
  elements.promptInput.value = template.prompt;
  elements.charCount.textContent = template.prompt.length;
  showToast(`Loaded "${template.title}" template!`, 'success');
  parseVariables();
}

// --- DYNAMIC VARIABLE EXTRACTION ---
function parseVariables() {
  const text = elements.promptInput.value;
  elements.charCount.textContent = text.length;
  
  // Match bracket expressions: [variable_name] or {{variable_name}}
  const regex = /\[([a-zA-Z0-9_\-\s]+)\]|\{\{([a-zA-Z0-9_\-\s]+)\}\}/g;
  let match;
  const foundVariables = new Set();
  
  while ((match = regex.exec(text)) !== null) {
    // match[1] corresponds to [var], match[2] corresponds to {{var}}
    const varName = (match[1] || match[2]).trim();
    if (varName) foundVariables.add(varName);
  }
  
  if (foundVariables.size > 0 && state.activeTab !== 'history') {
    elements.variablesCard.classList.remove('hidden');
    elements.compiledPreviewPanel.classList.remove('hidden');
    
    // Sync existing input values
    const oldValues = {};
    elements.variablesInputsList.querySelectorAll('.variable-input').forEach(input => {
      oldValues[input.getAttribute('data-var')] = input.value;
    });
    
    elements.variablesInputsList.innerHTML = '';
    
    foundVariables.forEach(v => {
      const row = document.createElement('div');
      row.className = 'variable-row';
      row.innerHTML = `
        <label for="var-${v}" title="${v}">${v}</label>
        <input type="text" id="var-${v}" class="form-control variable-input" data-var="${v}" placeholder="Enter ${v}..." value="${oldValues[v] || ''}">
      `;
      
      row.querySelector('input').addEventListener('input', (e) => {
        state.variables[v] = e.target.value;
        compilePromptPreview();
      });
      
      elements.variablesInputsList.appendChild(row);
      // Pre-fill state value if not already present
      if (!state.variables[v]) {
        state.variables[v] = oldValues[v] || '';
      }
    });
  } else {
    elements.variablesCard.classList.add('hidden');
    elements.compiledPreviewPanel.classList.add('hidden');
  }
  
  compilePromptPreview();
}

function compilePromptPreview() {
  let compiled = elements.promptInput.value;
  
  // Replace brackets and curly braces
  for (const [key, value] of Object.entries(state.variables)) {
    const val = value.trim() || `[${key}]`;
    
    // Replace [key]
    const escapedKey1 = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex1 = new RegExp(`\\[\\s*${escapedKey1}\\s*\\]`, 'g');
    compiled = compiled.replace(regex1, val);
    
    // Replace {{key}}
    const regex2 = new RegExp(`\\{\\{\\s*${escapedKey1}\\s*\\}\\}`, 'g');
    compiled = compiled.replace(regex2, val);
  }
  
  elements.compiledPreviewText.textContent = compiled;
  state.activePrompt = compiled;
}

// --- QUICK ACTIONS / MODIFIERS ---
document.querySelectorAll('.btn-modifier').forEach(btn => {
  btn.addEventListener('click', () => {
    const modifierType = btn.getAttribute('data-mod');
    const canvasText = elements.promptInput.value;
    
    let addition = '';
    switch (modifierType) {
      case 'json':
        addition = '\n\nReturn the output strictly in valid JSON format. Do not write any explanations before or after the JSON structure. Ensure the JSON is clean and parsable.';
        break;
      case 'steps':
        addition = '\n\nThink step-by-step and write down your reasoning process details before outputting the final conclusion.';
        break;
      case 'shorten':
        addition = '\n\nProvide the output in a highly concise format. Strip all conversational intros, outlines, and summaries. Go straight to the point.';
        break;
      case 'persona':
        addition = '\n\nAssume the role of a world-class senior expert with over 15 years of industry-leading experience in this domain. Provide authoritative and depth-first responses.';
        break;
      case 'examples':
        addition = '\n\nInclude at least two concrete, production-grade examples or usage scenarios to demonstrate your points.';
        break;
    }
    
    elements.promptInput.value = canvasText + addition;
    elements.promptInput.focus();
    parseVariables();
    showToast('Applied quick modifier!', 'success');
  });
});

// --- GEMINI API CALLER ---
async function callGemini(systemPrompt, userContent) {
  if (!state.apiKey) {
    elements.settingsModal.classList.remove('hidden');
    showToast('Please configure your Gemini API Key first!', 'error');
    throw new Error('API Key missing');
  }
  
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${state.selectedModel}:generateContent?key=${state.apiKey}`;
  
  // Format Payload according to Gemini API Schema
  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `${systemPrompt}\n\nUser Input Prompt to Process:\n${userContent}`
          }
        ]
      }
    ],
    generationConfig: {
      temperature: state.temperature
    }
  };
  
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    const errorMsg = errorData.error?.message || response.statusText;
    throw new Error(`Gemini API Error: ${errorMsg}`);
  }
  
  const data = await response.json();
  const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!textOutput) {
    throw new Error('Empty response received from Gemini.');
  }
  
  return textOutput;
}

// --- WORKSPACE ACTIONS ENGINE ---
elements.actionBtn.addEventListener('click', handleWorkspaceAction);

async function handleWorkspaceAction() {
  const promptText = elements.promptInput.value.trim();
  
  if (!promptText) {
    showToast('Please type a prompt in the canvas first!', 'warning');
    return;
  }
  
  // Templates tab does not query the API; it loaded a template, so let's switch to improve or playground
  if (state.activeTab === 'templates') {
    switchTab('improve');
    document.querySelectorAll('.nav-item').forEach(i => {
      if (i.getAttribute('data-tab') === 'improve') {
        document.querySelectorAll('.nav-item').forEach(r => r.classList.remove('active'));
        i.classList.add('active');
      }
    });
    return;
  }
  
  setLoading(true);
  
  let systemInstruction = '';
  let queryText = promptText;
  
  switch (state.activeTab) {
    case 'improve':
      const modelTarget = elements.improveTargetModel.value;
      const toneSelect = elements.improveTone.value;
      systemInstruction = `You are a world-class Prompt Engineer. Rewrite the user's input prompt to achieve maximum compliance and performance. 
      Use clear system instructions, set context, establish clear guidelines, assign role/persona, outline inputs, and dictate precise output structures.
      Optimize specifically for: ${modelTarget} model architecture.
      Use a ${toneSelect} tone direction.
      
      You must respond in Markdown. 
      Start your response with a header "### Optimized Prompt" followed by a markdown code block containing ONLY the optimized prompt. 
      Then, provide a section "### Detailed Modifications" describing why changes were made.
      Do not wrap your entire response in a single code block.`;
      break;
      
    case 'explain':
      systemInstruction = `You are an expert AI Prompt Auditor. Break down the user's prompt and evaluate it thoroughly. 
      Structure your analysis as follows in beautiful Markdown:
      1. **Prompt Score:** Assign an overall rating from 1 to 10 with reasons.
      2. **Core Strengths:** What is defined correctly.
      3. **Weaknesses & Blindspots:** What is ambiguous or could cause hallunications.
      4. **Linguistic Construction:** Review grammar and instruction clarity.
      5. **Refinement Suggestions:** Quick changes to boost precision.`;
      break;
      
    case 'convert':
      const src = elements.sourcePlatform.value;
      const dest = elements.targetPlatform.value;
      systemInstruction = `You are an AI prompt conversion tool. Translate the user's prompt designed for '${src}' into an equivalent, optimized prompt for '${dest}'.
      If converting to Claude, make sure to structure context using XML tags.
      If converting to Midjourney, convert it into a stylized descriptive visual prompt with camera details, settings, and visual parameters (e.g. --ar 16:9).
      If converting to ChatGPT or Gemini, structure it using clear sections and instructions.
      
      Respond in Markdown. Deliver the translated prompt in a code block under a header "### Converted Prompt", followed by a "### Platform Adjustments" list.`;
      break;
      
    case 'playground':
      // Playground runs the compiled prompt directly
      systemInstruction = `Respond to the following prompt directly, as an LLM would:`;
      queryText = state.activePrompt; // Use the compiled variable version
      break;
  }
  
  try {
    const output = await callGemini(systemInstruction, queryText);
    state.lastResponse = output;
    
    // Store in History
    addToHistory(state.activeTab, promptText, output);
    
    // Display Output
    renderOutput(output);
    showToast('Analysis completed successfully!', 'success');
  } catch (error) {
    console.error(error);
    showToast(error.message, 'error');
    elements.outputEmptyState.innerHTML = `
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.5">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <p style="color:#fca5a5">${error.message}</p>
    `;
    elements.outputEmptyState.classList.remove('hidden');
    elements.outputData.classList.add('hidden');
  } finally {
    setLoading(false);
  }
}

function setLoading(isLoading) {
  if (isLoading) {
    elements.outputLoader.classList.remove('hidden');
    elements.outputEmptyState.classList.add('hidden');
    elements.outputData.classList.add('hidden');
    elements.diffViewport.classList.add('hidden');
    elements.actionBtn.disabled = true;
    elements.actionBtn.classList.add('pulse');
  } else {
    elements.outputLoader.classList.add('hidden');
    elements.actionBtn.disabled = false;
    elements.actionBtn.classList.remove('pulse');
  }
}

// --- OUTPUT RENDERER & MD PARSER ---
function renderOutput(rawMarkdown) {
  elements.outputEmptyState.classList.add('hidden');
  elements.outputData.classList.remove('hidden');
  
  // Show diff and playground options appropriately
  if (state.activeTab === 'improve') {
    elements.diffTabs.classList.remove('hidden');
    // Default to markdown view
    setDiffTabMode('markdown');
  } else {
    elements.diffTabs.classList.add('hidden');
    elements.diffViewport.classList.add('hidden');
    elements.outputData.classList.remove('hidden');
  }
  
  // Parse and display markdown
  elements.outputData.innerHTML = parseMarkdown(rawMarkdown);
  
  // Setup Playground trigger button in output header
  if (state.activeTab === 'improve' || state.activeTab === 'convert') {
    elements.runInPlaygroundBtn.classList.remove('hidden');
  } else {
    elements.runInPlaygroundBtn.classList.add('hidden');
  }
}

function parseMarkdown(md) {
  // Simple regex markdown parser for preview
  let html = md;
  
  // Code blocks: ```language ... ```
  html = html.replace(/```[a-z]*\n([\s\S]*?)\n```/g, (match, code) => {
    // Escape HTML characters
    const escaped = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return `<pre><code>${escaped}</code></pre>`;
  });
  
  // Inline code: `code`
  html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>');
  
  // Bold: **text**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  
  // Headings
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // Blockquotes
  html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');
  
  // Lists
  html = html.replace(/^\* (.*$)/gim, '<ul><li>$1</li></ul>');
  html = html.replace(/^- (.*$)/gim, '<ul><li>$1</li></ul>');
  html = html.replace(/^\d+\. (.*$)/gim, '<ol><li>$1</li></ol>');
  
  // Merge consecutive list tags
  html = html.replace(/<\/ul>\s*<ul>/g, '');
  html = html.replace(/<\/ol>\s*<ol>/g, '');
  
  // Paragraph split
  html = html.split('\n\n').map(p => {
    if (p.trim().startsWith('<h') || p.trim().startsWith('<pre') || p.trim().startsWith('<blockquote') || p.trim().startsWith('<ul') || p.trim().startsWith('<ol')) {
      return p;
    }
    return `<p>${p.replace(/\n/g, '<br>')}</p>`;
  }).join('\n\n');
  
  return html;
}

// --- BEFORE vs AFTER DIFF VIEWER ---
function generateDiff(original, improvedResponse) {
  // Extract improved prompt from response
  // Our system prompt requests the improved prompt inside a code block
  const codeBlockRegex = /```(?:[a-z]*)\n([\s\S]*?)\n```/;
  const match = improvedResponse.match(codeBlockRegex);
  const refinedPrompt = match ? match[1] : improvedResponse;
  
  const originalLines = original.split('\n');
  const refinedLines = refinedPrompt.split('\n');
  
  let diffHtml = '';
  
  const maxLines = Math.max(originalLines.length, refinedLines.length);
  for (let i = 0; i < maxLines; i++) {
    const orig = originalLines[i];
    const ref = refinedLines[i];
    
    if (orig === ref) {
      if (orig !== undefined) {
        diffHtml += `<div class="diff-line neutral">${escapeHtml(orig)}</div>`;
      }
    } else {
      if (orig !== undefined && orig.trim() !== '') {
        diffHtml += `<div class="diff-line removed">- ${escapeHtml(orig)}</div>`;
      }
      if (ref !== undefined && ref.trim() !== '') {
        diffHtml += `<div class="diff-line added">+ ${escapeHtml(ref)}</div>`;
      }
    }
  }
  
  elements.diffViewport.innerHTML = diffHtml;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function setDiffTabMode(mode) {
  document.querySelectorAll('[data-output-mode]').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-output-mode') === mode) {
      btn.classList.add('active');
    }
  });
  
  if (mode === 'diff') {
    generateDiff(elements.promptInput.value, state.lastResponse);
    elements.outputData.classList.add('hidden');
    elements.diffViewport.classList.remove('hidden');
  } else {
    elements.outputData.classList.remove('hidden');
    elements.diffViewport.classList.add('hidden');
  }
}

// Diff toggle event listener
document.querySelectorAll('[data-output-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    setDiffTabMode(btn.getAttribute('data-output-mode'));
  });
});

// --- PLAYGROUND REDIRECTS ---
elements.runInPlaygroundBtn.addEventListener('click', () => {
  // Extract prompt from code block of last response
  const codeBlockRegex = /```(?:[a-z]*)\n([\s\S]*?)\n```/;
  const match = state.lastResponse.match(codeBlockRegex);
  const refinedPrompt = match ? match[1] : state.lastResponse;
  
  elements.promptInput.value = refinedPrompt;
  switchTab('playground');
  
  // Set navbar highlights
  elements.navItems.forEach(i => {
    i.classList.remove('active');
    if (i.getAttribute('data-tab') === 'playground') {
      i.classList.add('active');
    }
  });
  
  showToast('Copied refined prompt to Playground canvas!', 'success');
});

// --- SETTINGS MODAL ACTIONS ---
elements.settingsTriggers.forEach(trigger => {
  trigger.addEventListener('click', () => {
    elements.apiKeyInput.value = state.apiKey;
    elements.apiModelSelect.value = state.selectedModel;
    elements.settingsModal.classList.remove('hidden');
  });
});

elements.settingsCloseBtn.addEventListener('click', () => {
  elements.settingsModal.classList.add('hidden');
});

elements.settingsCancelBtn.addEventListener('click', () => {
  elements.settingsModal.classList.add('hidden');
});

elements.settingsSaveBtn.addEventListener('click', saveSettings);

// Clear prompt canvas
elements.clearInputBtn.addEventListener('click', () => {
  elements.promptInput.value = '';
  parseVariables();
  showToast('Canvas cleared!', 'info');
});

// Real-time variable listener
elements.promptInput.addEventListener('input', parseVariables);

// Copy Workspace outputs
elements.copyOutputBtn.addEventListener('click', () => {
  let textToCopy = state.lastResponse;
  
  // If we are looking at refined prompt, copy just the code block content if possible
  if (state.activeTab === 'improve' || state.activeTab === 'convert') {
    const codeBlockRegex = /```(?:[a-z]*)\n([\s\S]*?)\n```/;
    const match = state.lastResponse.match(codeBlockRegex);
    if (match) {
      textToCopy = match[1];
    }
  }
  
  navigator.clipboard.writeText(textToCopy).then(() => {
    showToast('Copied to clipboard!', 'success');
  }).catch(err => {
    showToast('Failed to copy text.', 'error');
  });
});

elements.copyCompiledPreviewBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(state.activePrompt).then(() => {
    showToast('Copied compiled preview!', 'success');
  }).catch(err => {
    showToast('Failed to copy text.', 'error');
  });
});

// --- FAVORITES ENGINE ---
elements.favoriteOutputBtn.addEventListener('click', () => {
  if (!state.lastResponse) return;
  
  // Star the last item added to history or add current output as a favorite item
  if (state.history.length > 0) {
    const latest = state.history[0];
    latest.starred = !latest.starred;
    saveHistory();
    showToast(latest.starred ? 'Added to Favorites!' : 'Removed from Favorites.', 'success');
  }
});

// --- HISTORY & FAVORITES LIST ---
function addToHistory(type, input, output) {
  const newItem = {
    id: 'hist-' + Date.now(),
    timestamp: new Date().toLocaleTimeString() + ' ' + new Date().toLocaleDateString(),
    type: type,
    input: input,
    output: output,
    starred: false
  };
  
  state.history.unshift(newItem); // Add to beginning
  // Restrict to max 50 items
  if (state.history.length > 50) {
    state.history.pop();
  }
  saveHistory();
}

function renderHistory(filterStarred = false) {
  elements.historyListContainer.innerHTML = '';
  
  let list = state.history;
  if (filterStarred) {
    list = state.history.filter(item => item.starred);
  }
  
  const searchVal = elements.historySearchInput.value.toLowerCase();
  if (searchVal) {
    list = list.filter(item => 
      item.input.toLowerCase().includes(searchVal) || 
      item.output.toLowerCase().includes(searchVal)
    );
  }
  
  if (list.length === 0) {
    elements.historyListContainer.innerHTML = `
      <div class="empty-state">
        <p>No history items match the criteria.</p>
      </div>
    `;
    return;
  }
  
  list.forEach(item => {
    const card = document.createElement('div');
    card.className = 'history-card';
    card.innerHTML = `
      <div class="history-card-header">
        <div class="history-meta">
          <span class="badge">${item.type.toUpperCase()}</span>
          <span class="history-time">${item.timestamp}</span>
        </div>
        <div class="history-actions">
          <button class="history-btn-fav ${item.starred ? 'starred' : ''}" data-id="${item.id}" title="Toggle Star">
            ${item.starred ? '★' : '☆'}
          </button>
          <button class="btn btn-secondary btn-sm btn-restore" data-id="${item.id}">Restore to Canvas</button>
          <button class="btn btn-danger btn-sm btn-delete-hist" data-id="${item.id}">Delete</button>
        </div>
      </div>
      <div class="history-card-body">
        <div class="history-snippet">
          <span>Input Draft</span>
          <p>${escapeHtml(item.input)}</p>
        </div>
        <div class="history-snippet">
          <span>Processed Output</span>
          <p>${escapeHtml(item.output)}</p>
        </div>
      </div>
    `;
    
    // Wire favorites toggle
    card.querySelector('.history-btn-fav').addEventListener('click', (e) => {
      toggleFavorite(item.id);
      renderHistory(filterStarred);
    });
    
    // Wire restore button
    card.querySelector('.btn-restore').addEventListener('click', () => {
      elements.promptInput.value = item.input;
      switchTab(item.type);
      
      // Update navbar state
      elements.navItems.forEach(i => {
        i.classList.remove('active');
        if (i.getAttribute('data-tab') === item.type) {
          i.classList.add('active');
        }
      });
      
      showToast('Restored draft to editor canvas!', 'success');
    });
    
    // Wire delete button
    card.querySelector('.btn-delete-hist').addEventListener('click', () => {
      deleteHistoryItem(item.id);
      renderHistory(filterStarred);
    });
    
    elements.historyListContainer.appendChild(card);
  });
}

function toggleFavorite(id) {
  const item = state.history.find(h => h.id === id);
  if (item) {
    item.starred = !item.starred;
    saveHistory();
    showToast(item.starred ? 'Added to Favorites!' : 'Removed from Favorites.', 'success');
  }
}

function deleteHistoryItem(id) {
  state.history = state.history.filter(h => h.id !== id);
  saveHistory();
  showToast('Removed from history.', 'info');
}

// Wire history buttons
elements.btnFilterAll.addEventListener('click', () => {
  elements.btnFilterAll.classList.add('active');
  elements.btnFilterFavorites.classList.remove('active');
  renderHistory(false);
});

elements.btnFilterFavorites.addEventListener('click', () => {
  elements.btnFilterAll.classList.remove('active');
  elements.btnFilterFavorites.classList.add('active');
  renderHistory(true);
});

elements.historySearchInput.addEventListener('input', () => {
  const isFavoritesOnly = elements.btnFilterFavorites.classList.contains('active');
  renderHistory(isFavoritesOnly);
});

elements.btnClearHistoryBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to clear your entire local history?')) {
    state.history = [];
    saveHistory();
    renderHistory();
    showToast('History cleared!', 'success');
  }
});

// Start the application
window.addEventListener('DOMContentLoaded', init);
