import { useMemo } from 'react';
import {
  Route,
  Routes,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { cn } from 'lib/cn';
import { CredentialsPanel } from 'views/credentials';
import { DailyJournalDayPage } from 'views/journal/DailyJournalDayPage';
import { DailyJournalPanel } from 'views/journal/DailyJournalPanel';
import { NotepadPanel } from 'views/notepad/NotepadPanel';
import { TodoPanel } from 'views/todo/TodoPanel';

export type MainTabId = 'todo' | 'notepad' | 'credentials' | 'journal';

const MAIN_TABS: { id: MainTabId; label: string }[] = [
  { id: 'todo', label: '代辦事項' },
  { id: 'notepad', label: '記事本（多分頁）' },
  { id: 'credentials', label: '帳號密碼紀錄' },
  { id: 'journal', label: '每日小記' },
];

function isMainTabId(v: string | null): v is MainTabId {
  return (
    v === 'todo' ||
    v === 'notepad' ||
    v === 'credentials' ||
    v === 'journal'
  );
}

function JournalDayPageRoute() {
  const { isoDate } = useParams();
  return <DailyJournalDayPage key={isoDate} />;
}

function WorkspaceHome() {
  const [searchParams, setSearchParams] = useSearchParams();

  const mainTab = useMemo((): MainTabId => {
    const t = searchParams.get('tab');
    return isMainTabId(t) ? t : 'todo';
  }, [searchParams]);

  function setMainTab(id: MainTabId) {
    if (id === 'todo') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab: id }, { replace: true });
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,#1e3a5f_0%,#0f1419_55%)] text-dash-text">
      <header className="px-6 pb-4 pt-6">
        <div className="mx-auto flex w-full max-w-[1440px] items-center gap-4">
          <span
            className="h-11 w-11 shrink-0 rounded-[14px] bg-gradient-to-br from-sky-400 to-indigo-400 shadow-card"
            aria-hidden
          />
          <div>
            <h1 className="m-0 text-2xl font-bold tracking-tight">
              我的工作台
            </h1>
            <p className="mt-0.5 text-sm text-dash-muted">
              代辦 · 筆記 · 帳號 · 日記（本機儲存）
            </p>
          </div>
        </div>
      </header>

      <nav
        className="mx-auto mb-4 flex w-full max-w-[1440px] flex-wrap gap-2 px-6"
        aria-label="主要功能分頁"
      >
        {MAIN_TABS.map((t) => (
          <button
            key={t.id}
            id={`nav-${t.id}`}
            type="button"
            role="tab"
            aria-selected={mainTab === t.id}
            aria-controls={`panel-${t.id}`}
            className={cn(
              'cursor-pointer rounded-dash-sm border border-dash bg-transparent px-4 py-2 text-sm font-semibold text-dash-muted transition-colors hover:bg-dash-surface hover:text-dash-text',
              mainTab === t.id &&
                'border-sky-400/35 bg-sky-400/15 text-dash-accent'
            )}
            onClick={() => setMainTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="mx-auto w-full max-w-[1440px] px-6 pb-10">
        <div
          className="tab-panel"
          role="tabpanel"
          hidden={mainTab !== 'todo'}
          id="panel-todo"
          aria-labelledby="nav-todo"
        >
          {mainTab === 'todo' && <TodoPanel />}
        </div>
        <div
          className="tab-panel"
          role="tabpanel"
          hidden={mainTab !== 'notepad'}
          id="panel-notepad"
          aria-labelledby="nav-notepad"
        >
          {mainTab === 'notepad' && <NotepadPanel />}
        </div>
        <div
          className="tab-panel"
          role="tabpanel"
          hidden={mainTab !== 'credentials'}
          id="panel-credentials"
          aria-labelledby="nav-credentials"
        >
          {mainTab === 'credentials' && <CredentialsPanel />}
        </div>
        <div
          className="tab-panel"
          role="tabpanel"
          hidden={mainTab !== 'journal'}
          id="panel-journal"
          aria-labelledby="nav-journal"
        >
          {mainTab === 'journal' && <DailyJournalPanel />}
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/journal/:isoDate" element={<JournalDayPageRoute />} />
      <Route path="*" element={<WorkspaceHome />} />
    </Routes>
  );
}

export default App;
