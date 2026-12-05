import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/plus-jakarta-sans'
import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// oxlint-disable-next-line react/only-export-components
const RenderStudio = lazy(() => import('./components/three/RenderStudio.tsx'))
const isRender = new URLSearchParams(location.search).has('render')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isRender ? (
      <Suspense fallback={null}>
        <RenderStudio />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
