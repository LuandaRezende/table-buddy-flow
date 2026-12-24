import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PublicAddToWaitlistDialog } from '@/components/PublicAddToWaitlistDialog';

const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  toast: vi.fn(),
  rpc: vi.fn(),
  user: null as unknown,
}));
vi.mock('@/integrations/lovable', () => ({ lovable: { auth: { signInWithOAuth: mocks.signIn } } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc } }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: mocks.user }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: mocks.toast }) }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.user = null;
  mocks.signIn.mockResolvedValue({ redirected: true });
  mocks.rpc.mockResolvedValue({ data: null });
  window.history.replaceState({}, '', '/r/restaurante-teste');
});

const openDialog = () => render(<PublicAddToWaitlistDialog open onOpenChange={vi.fn()} restaurantId="restaurant-test" />);

test('inicia Google mantendo o restaurante na URL pública de retorno', async () => {
  openDialog();
  fireEvent.click(screen.getByRole('button', { name: 'Continuar com Google', exact: true }));
  await waitFor(() => expect(mocks.signIn).toHaveBeenCalledWith('google', {
    redirect_uri: `${window.location.origin}/r/restaurante-teste?waitlistRestaurant=restaurant-test`,
    extraParams: { prompt: 'select_account' },
  }));
});

test('não permite cadastrar na fila antes da autenticação', () => {
  openDialog();
  expect(screen.queryByLabelText('Quantidade de pessoas')).not.toBeInTheDocument();
  expect(mocks.rpc).not.toHaveBeenCalled();
});

test('exibe a falha de Google e permite tentar novamente', async () => {
  mocks.signIn.mockResolvedValue({ error: new Error('Acesso cancelado') });
  openDialog();
  const button = screen.getByRole('button', { name: 'Continuar com Google', exact: true });
  fireEvent.click(button);
  await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith({
    title: 'Erro no acesso com Google', description: 'Acesso cancelado', variant: 'destructive',
  }));
  await waitFor(() => expect(button).toBeEnabled());
});
