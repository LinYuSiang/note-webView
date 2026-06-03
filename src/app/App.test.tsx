import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

test('renders workspace title and main tabs', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(screen.getByRole('heading', { name: /我的工作台/ })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /代辦事項/ })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /記事本（多分頁）/ })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /帳號密碼紀錄/ })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /每日小記/ })).toBeInTheDocument();
});
