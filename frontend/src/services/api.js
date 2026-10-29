// API Client for Smart AI Code Assistant Spring Boot REST API
import { SAMPLES } from '../utils/samples';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Health check endpoint call to Java Spring Boot backend
 */
export async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const response = await fetch(`${API_BASE}/health`, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      return {
        online: true,
        aiConfigured: data.aiConfigured || false,
        aiProvider: data.aiProvider || 'Unknown',
        aiModel: data.aiModel || 'None',
        mode: data.mode || (data.aiConfigured ? 'Live AI' : 'Demo Mode'),
        timestamp: data.timestamp
      };
    }
    return { online: false, aiConfigured: false, mode: 'Offline / Client Demo Fallback' };
  } catch (err) {
    return {
      online: false,
      aiConfigured: false,
      mode: 'Offline / Client Demo Fallback',
      error: err.name === 'AbortError' ? 'Connection timed out' : 'Backend unreachable'
    };
  }
}

/**
 * Universal analysis runner: attempts real backend first, falls back gracefully to demo mode
 */
async function runAnalysis(endpoint, payload, analysisType) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s timeout for AI response

    const response = await fetch(`${API_BASE}/analysis/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        data: data.result || data,
        isDemo: data.demoMode ?? false,
        modelUsed: data.modelUsed || (data.demoMode ? 'Deterministic Demo Provider' : 'Gemini AI'),
        source: 'backend'
      };
    }

    // If backend returned 4xx or 5xx, try to read backend error
    const errText = await response.text();
    console.warn(`Backend responded with ${response.status}: ${errText}`);
    return getClientDemoFallback(payload.language, payload.code, analysisType, `Backend HTTP ${response.status}: ${errText}`);
  } catch (netErr) {
    console.warn('Backend call failed, using client demo fallback:', netErr.message);
    return getClientDemoFallback(payload.language, payload.code, analysisType, 'Backend unreachable. Running client-side demonstration.');
  }
}

export async function explainCode(language, code) {
  return runAnalysis('explain', { language, code }, 'explain');
}

export async function debugCode(language, code) {
  return runAnalysis('debug', { language, code }, 'debug');
}

export async function improveCode(language, code) {
  return runAnalysis('improve', { language, code }, 'improve');
}

export async function generateTests(language, code) {
  return runAnalysis('tests', { language, code }, 'tests');
}

export async function analyzeComplexity(language, code) {
  return runAnalysis('complexity', { language, code }, 'complexity');
}

export async function sendChatMessage(message, conversationHistory = [], language = 'java', contextCode = '') {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        message,
        history: conversationHistory,
        language,
        contextCode
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      return {
        reply: data.reply || data.message,
        isDemo: data.demoMode ?? false,
        modelUsed: data.modelUsed || (data.demoMode ? 'Deterministic Demo Provider' : 'Gemini AI')
      };
    }
  } catch (err) {
    console.warn('Chat backend unreachable, using fallback response:', err);
  }

  // Conversational fallback
  return {
    reply: generateDeterministicChatReply(message, language),
    isDemo: true,
    modelUsed: 'Demo Mode (Offline Fallback)'
  };
}

/**
 * Client-side deterministic fallback when backend is offline or unconfigured
 */
function getClientDemoFallback(language, code, analysisType, notice) {
  const langKey = (language || 'java').toLowerCase();
  const sample = SAMPLES[langKey] || SAMPLES.java;
  const analysisData = sample.analyses[analysisType] || sample.analyses.explain;

  return {
    success: true,
    data: analysisData,
    isDemo: true,
    modelUsed: 'Demo Mode (Deterministic Template)',
    source: 'client-fallback',
    notice: notice || 'Real AI is unconfigured or backend offline. Showing verified deterministic sample analysis.'
  };
}

function generateDeterministicChatReply(message, language) {
  const lower = message.toLowerCase();
  if (lower.includes('memory leak') || lower.includes('leak')) {
    return `In **${language.toUpperCase()}**, memory leaks frequently occur when objects remain referenced by static variables, unclosed streams, or un-deregistered event listeners. To prevent this:\n\n1. Ensure bounded collections with LRU eviction.\n2. Always close resources using \`try-with-resources\` (Java) or context managers (\`with\` in Python).\n3. Use memory profiling tools like VisualVM or Valgrind.\n\n*Note: This is a demonstration reply from the demo mode engine.*`;
  }
  if (lower.includes('complexity') || lower.includes('big o')) {
    return `Big O notation measures the asymptotic upper bound of an algorithm's execution time or memory footprint. Common categories include:\n- **O(1)**: Constant time (e.g., Hash table lookup)\n- **O(log N)**: Logarithmic time (e.g., Binary Search)\n- **O(N)**: Linear time (e.g., Single loop traversal)\n- **O(N log N)**: Linearithmic time (e.g., MergeSort, QuickSort average)\n- **O(N²)**: Quadratic time (e.g., Nested loop comparisons)\n\n*Note: This is a demonstration reply from the demo mode engine.*`;
  }
  if (lower.includes('test') || lower.includes('unit test')) {
    return `Effective unit tests follow the **AAA Pattern** (Arrange, Act, Assert). Good unit tests should be isolated, deterministic, fast, and test both happy paths and edge cases (null inputs, empty boundaries, large numbers).\n\n*Note: This is a demonstration reply from the demo mode engine.*`;
  }
  return `Hello! I am your **Smart AI Code Assistant**. You asked: "${message}".\n\nWhen connected to a live Google Gemini API key or configured AI backend, I provide contextual reasoning directly on your custom code. Currently running in **Demo Mode**.\n\nTo enable full live AI responses, configure your \`AI_API_KEY\` in \`backend/.env\` or the system environment!`;
}
