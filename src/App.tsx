import { PageRenderer } from './cms/PageRenderer'
import { getPage } from './cms/pages'

function App() {
  return <PageRenderer page={getPage(window.location.pathname)} />
}

export default App
