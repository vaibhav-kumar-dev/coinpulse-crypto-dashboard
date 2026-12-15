import { mount } from 'svelte';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './index.css';
import App from './App.svelte';
import { spotlight } from './lib/spotlight';

spotlight();

export default mount(App, { target: document.getElementById('app')!, intro: true });
