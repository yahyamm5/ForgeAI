import { useState } from 'react';
import { useApiStore } from '../API/apiStore'; // Adjust this path based on your folder structure
import { 
  ThemeProvider, 
  createTheme, 
  CssBaseline, 
  Box, 
  AppBar, 
  Toolbar, 
  Typography, 
  Grid, 
  Paper, 
  TextField, 
  FormControl, 
  Select, 
  MenuItem, 
  Button, 
  Chip,
  Card,
  CardContent,
  CircularProgress
} from '@mui/material';
import { 
  Layers, 
  Wand2, 
  Hammer, 
  Route, 
  CheckCircle2, 
  Circle, 
  Lock, 
  Server, 
  Database, 
  ExternalLink, 
  Download, 
  Terminal 
} from 'lucide-react';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0B0F19',
      paper: '#0F1626',
    },
    primary: { main: '#06b6d4' },
    secondary: { main: '#3b82f6' },
    success: { main: '#22c55e' },
    warning: { main: '#f59e0b' },
    text: {
      primary: '#F3F4F6',
      secondary: '#9CA3AF',
    },
    divider: '#1F2937',
  },
  typography: {
    fontFamily: '"Inter", sans-serif',
  },
});

export default function MainPage() {
  // --- Local Form Component States ---
  const [appName, setAppName] = useState('my_scaffolded_app');
  const [languageStack, setLanguageStack] = useState('Python');
  const [dbType, setDbType] = useState('sqlite');
  const [prompt, setPrompt] = useState('');

  // --- Bind Global Zustand Orchestration Store ---
  const { 
    isLoading, 
    activeStep, 
    terminalLogs, 
    runtimeMetadata, 
    runForgePipeline,
    resetPipeline 
  } = useApiStore();

  // Handle execution submit handler
  const handleForgeAndDeploy = () => {
    runForgePipeline({
      appName,
      languageStack,
      dbType,
      prompt
    });
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', display: 'flex', flexDirection: 'column', color: 'text.primary' }}>
        
        {/* Navigation Bar Header */}
        <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Toolbar sx={{ justifyContent: 'space-between', px: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)', p: 1, borderRadius: 2, display: 'flex', color: 'white' }}>
                <Layers size={22} />
              </Box>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>ForgeAI</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>AI Application Scaffolder & Deployment Engine</Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {runtimeMetadata && (
                <Button size="small" color="inherit" onClick={resetPipeline} disabled={isLoading} sx={{ fontSize: '11px', textTransform: 'none' }}>
                  Reset Workspace
                </Button>
              )}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#1E293B', border: '1px solid #334155', px: 2, py: 0.5, borderRadius: 1.5 }}>
                <Box sx={{ width: 8, height: 8, bgcolor: isLoading ? '#f59e0b' : '#22c55e', borderRadius: '50%' }} />
                <Typography variant="caption" sx={{ fontFamily: '"Fira Code", monospace', color: '#CBD5E1' }}>
                  {isLoading ? 'Ollama: Processing...' : 'Ollama: llama3.2:1b'}
                </Typography>
              </Box>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Core Layout Workspace */}
        <Grid container spacing={3} sx={{ p: 3, flexGrow: 1, height: 'calc(100vh - 70px)', overflow: 'hidden' }}>
          
          {/* Column 1: Config Parameters Form panel */}
          <Grid item xs={12} lg={4} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Paper variant="outlined" sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box>
                <Typography variant="subtitle2" color="primary.main" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Wand2 size={16} /> GENERATOR CONFIGURATION
                </Typography>
                <Typography variant="caption" color="text.secondary">Specify constraints to direct structural microservice layout rules.</Typography>
              </Box>
              
              <TextField
               label="Workspace Project Name"
               variant="outlined" 
               size="small" 
               fullWidth 
               value={appName}
               onChange={(e) => setAppName(e.target.value)}
               disabled={isLoading}
              />

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <FormControl fullWidth size="small">
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>Language Stack</Typography>
                  <Select value={languageStack} onChange={(e) => setLanguageStack(e.target.value)} disabled={isLoading}>
                    <MenuItem value="Python">Python/Flask</MenuItem>
                    <MenuItem value="Java">Java/Spring Boot</MenuItem>
                  </Select>
                </FormControl>

                <FormControl fullWidth size="small">
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>Database Layer</Typography>
                  <Select value={dbType} onChange={(e) => setDbType(e.target.value)} disabled={isLoading}>
                    <MenuItem value="sqlite">SQLite (Embedded)</MenuItem>
                    <MenuItem value="postgres">PostgreSQL</MenuItem>
                    <MenuItem value="mysql">MySQL</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <TextField
                label="Functional Application Requirements"
                multiline
                rows={8}
                placeholder="Describe endpoints, models schemas, or specialized application route patterns..."
                fullWidth
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isLoading}
              />

              <Button 
                variant="contained" 
                fullWidth 
                size="large" 
                onClick={handleForgeAndDeploy}
                disabled={isLoading}
                startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : <Hammer size={16} />}
                sx={{ mt: 'auto', background: 'linear-gradient(90deg, #06b6d4 0%, #3b82f6 100%)', fontWeight: 600 }}
              >
                {isLoading ? 'Executing DevOps Pipeline...' : 'Forge & Deploy Stack'}
              </Button>
            </Paper>
          </Grid>

          {/* Column 2: Pipeline State Stepper Step Tracer Panel */}
          <Grid item xs={12} lg={3} sx={{ height: '100%' }}>
            <Paper variant="outlined" sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'secondary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Route size={16} /> ORCHESTRATOR TRACER
                </Typography>
                <Typography variant="caption" color="text.secondary">Real-time trace state mapping backend sequential progression.</Typography>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, pl: 1 }}>
                {[
                  { title: 'Gatekeeper Phase', desc: 'Semantic Intent & Bound Verification', stepIdx: 0 },
                  { title: 'Generation Phase', desc: 'Local Source File Scaffolding Check', stepIdx: 1 },
                  { title: 'Deployment Phase', desc: 'Host Docker Container Assembly', stepIdx: 2 },
                ].map((step, i) => {
                  const isCompleted = activeStep > step.stepIdx || (step.stepIdx === 2 && activeStep === 2 && !isLoading);
                  const isActive = activeStep === step.stepIdx && isLoading;

                  return (
                    <Box key={i} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                      <Box sx={{ mt: 0.5 }}>
                        {isCompleted ? <CheckCircle2 size={18} color="#22c55e" /> :
                         isActive ? <Circle size={18} color="#06b6d4" /> :
                         <Lock size={16} color="#4b5563" />}
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: isCompleted || isActive ? 'text.primary' : 'text.secondary' }}>
                          {step.title}
                        </Typography>
                        <Typography variant="caption" color={isActive ? 'primary.main' : 'text.secondary'}>
                          {step.desc}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Paper>
          </Grid>

          {/* Column 3: Live Running Context Panel & Pseudo Terminal Logs Viewer */}
          <Grid item xs={12} lg={5} sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
            
            {/* Active Runtime Infrastructure Box */}
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle2" color="success.main" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Server size={16} /> INFRASTRUCTURE CONTEXT
                </Typography>
                <Chip 
                  label={runtimeMetadata ? "ACTIVE IMAGE" : "STANDBY"} 
                  color={runtimeMetadata ? "success" : "default"} 
                  size="small" 
                  variant="outlined" 
                  sx={{ height: 20, fontSize: 10, fontWeight: 600 }} 
                />
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Card variant="outlined" sx={{ bgcolor: '#141C2E', borderColor: 'divider' }}>
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        🐳 Target Web Instance
                      </Typography>
                      <Typography variant="body2" sx={{ fontFamily: '"Fira Code", monospace', color: 'primary.main', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {runtimeMetadata ? `${appName.toLowerCase()}_web_container` : 'Awaiting dispatch...'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        {/* FIX: Bulletproof with optional chaining */}
                        Forward Port: <Box component="span" sx={{ color: 'text.primary', fontFamily: '"Fira Code", monospace' }}>{runtimeMetadata?.app_port ? `${runtimeMetadata.app_port}:${runtimeMetadata.app_port}` : 'N/A'}</Box>
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={6}>
                  <Card variant="outlined" sx={{ bgcolor: '#141C2E', borderColor: 'divider' }}>
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <Database size={12} /> Connected Database
                      </Typography>
                      <Typography variant="body2" sx={{ fontFamily: '"Fira Code", monospace', color: 'warning.main', fontWeight: 500 }}>
                        {dbType.toUpperCase()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        Network State: <Box component="span" sx={{ color: runtimeMetadata ? 'success.main' : 'text.secondary' }}>{runtimeMetadata ? 'BRIDGE_OK' : 'DISCONNECTED'}</Box>
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <Button 
                  // FIX: Bulletproof launch link mapping
                  href={runtimeMetadata?.app_port ? `http://localhost:${runtimeMetadata.app_port}` : undefined}
                  target="_blank" 
                  variant="outlined" 
                  fullWidth 
                  size="small" 
                  disabled={!runtimeMetadata?.app_port}
                  startIcon={<ExternalLink size={14} />}
                  sx={{ textTransform: 'none' }}
                >
                  Launch App Interface
                </Button>
                <Button variant="outlined" fullWidth size="small" disabled={!runtimeMetadata} startIcon={<Download size={14} />} sx={{ textTransform: 'none' }}>
                  Download Resource Bundle
                </Button>
              </Box>
            </Paper>

            {/* Orchestration Logs Real-time Terminal Log block */}
            <Paper variant="outlined" sx={{ p: 2, flexGrow: 1, bgcolor: '#050811', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1E293B', pb: 1, mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#ef4444' }} />
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#eab308' }} />
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#22c55e' }} />
                  </Box>
                  <Typography variant="caption" sx={{ fontFamily: '"Fira Code", monospace', fontWeight: 600, color: 'text.secondary' }}>
                    SYSTEM ORCHESTRATION EVENT STREAM
                  </Typography>
                </Box>
                <Terminal size={14} color="#334155" />
              </Box>
              
              <Box sx={{ flexGrow: 1, overflowY: 'auto', fontFamily: '"Fira Code", monospace', fontSize: '11px', display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                {terminalLogs.map((log, idx) => (
                  <Typography 
                    key={idx} 
                    variant="caption" 
                    sx={{ 
                      fontFamily: 'inherit', 
                      fontSize: 'inherit', 
                      whiteSpace: 'pre-wrap',
                      color: log.type === 'success' ? 'success.main' : 
                             log.type === 'warning' ? 'warning.main' : 
                             log.type === 'error' ? '#ef4444' : '#94a3b8' 
                    }}
                  >
                    [{log.time}] - {log.text}
                  </Typography>
                ))}
              </Box>
            </Paper>

          </Grid>
        </Grid>
      </Box>
    </ThemeProvider>
  );
}