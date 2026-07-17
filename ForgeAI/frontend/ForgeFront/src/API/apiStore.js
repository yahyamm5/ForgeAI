import { create } from 'zustand';
import axios from 'axios';

// Configure a base axios instance pointing to your local Django server
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const useApiStore = create((set, get) => ({
  // --- State Variables ---
  isLoading: false,
  activeStep: -1, // -1: Idle, 0: Gatekeeper, 1: Generator, 2: Dockerizer/Completed
  runtimeMetadata: null,
  terminalLogs: [
    { 
      time: new Date().toLocaleTimeString(), 
      type: 'info', 
      text: 'System standing by. Waiting for deployment parameters...' 
    }
  ],

  // --- Actions ---
  
  // Custom action to stream logs into the pseudo-terminal
  addLog: (text, type = 'info') => {
    set((state) => ({
      terminalLogs: [
        ...state.terminalLogs,
        { time: new Date().toLocaleTimeString(), type, text }
      ]
    }));
  },

  // Resets the workspace context before running a new pipeline execution
  resetPipeline: () => {
    set({
      activeStep: -1,
      runtimeMetadata: null,
      terminalLogs: [
        { 
          time: new Date().toLocaleTimeString(), 
          type: 'info', 
          text: 'Workspace reset. Ready for next instruction.' 
        }
      ]
    });
  },

  // Main action orchestrating the pipeline invocation
  runForgePipeline: async (payload) => {
    const { appName, languageStack, dbType, prompt } = payload;
    const { addLog } = get();

    if (!prompt || prompt.trim() === '') {
      addLog('ERROR: Prompt payload body cannot be empty.', 'error');
      return;
    }

    set({ isLoading: true, runtimeMetadata: null, activeStep: 0 });
    
    addLog(`Initializing Orchestrator Core... Workspace target: [${appName}]`, 'info');
    addLog('Evaluating functional scope safety constraints via Gatekeeper...', 'info');

    try {
      // Trigger the main Django gateway endpoint
      const response = await api.post('/orchestrator/run/', {
        prompt: prompt,
        app_name: appName,
        language_stack: languageStack,
        db_type: dbType
      });

      const data = response.data;

      // Check if Gatekeeper caught a standard conversation instead of an app build request
      if (data.pipeline_status === 'SKIPPED') {
        addLog(`GATEKEEPER WARNING: ${data.reason}`, 'warning');
        set({ activeStep: -1, isLoading: false });
        return;
      }

      // Progress visual tracer to Code Synthesis Phase
      addLog('SUCCESS: Intent validated as APPLICATION template request.', 'success');
      set({ activeStep: 1 });
      addLog(`GENERATOR: Instructing local Ollama instance to build out ${languageStack} files...`, 'info');

      // Introduce a brief timeout pacing block to make dashboard transition feedback look flawless
      await new Promise((resolve) => setTimeout(resolve, 1200));

      if (data.pipeline_status === 'COMPLETED') {
        // FIX: Saved with the correct backend property key 'runtime_metadata' instead of 'runtime_context'
        set({ activeStep: 2, runtimeMetadata: data.runtime_metadata });
        
        addLog(`SUCCESS: Generated project maps: ${JSON.stringify(data.generated_files)}`, 'success');
        addLog('DOCKERIZER: Compiling dynamic multi-container blueprints and linking network interfaces...', 'info');
        addLog(`DEPLOYMENT LIVE: Stack container active and listening on port ${data.runtime_metadata.app_port}`, 'success');
      } else {
        // Handle unexpected engine states or partial build steps safely
        addLog(`PIPELINE EXCEPTION [Stage: ${data.stage}]: ${data.error}`, 'error');
        set({ activeStep: -1 });
      }

    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message || 'Pipeline process encountered an unhandled crash.';
      addLog(`FATAL PIPELINE CRASH: ${errorMsg}`, 'error');
      set({ activeStep: -1 });
    } finally {
      set({ isLoading: false });
    }
  }
}));