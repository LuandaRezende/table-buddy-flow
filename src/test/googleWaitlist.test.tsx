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
  fireEvent.click(screen.getByRole('button', { name: /^Continuar com Google$/ }));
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
  const button = screen.getByRole('button', { name: /^Continuar com Google$/ });
  fireEvent.click(button);
  await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith({
    title: 'Erro no acesso com Google', description: 'Acesso cancelado', variant: 'destructive',
  }));
  await waitFor(() => expect(button).toBeEnabled());
});

test('atualiza a fila pública depois que o cliente remove a própria entrada', async () => {
  mocks.user = {
    id: 'user-google',
    email_confirmed_at: '2026-12-24T15:00:00Z',
    app_metadata: { provider: 'google' },
    identities: [{ provider: 'google' }],
    user_metadata: { full_name: 'Cliente Google' },
  };
  mocks.rpc.mockImplementation((name: string) => {
    if (name === 'get_my_verified_waitlist_phone') return Promise.resolve({ data: '+5511999999999' });
    if (name === 'self_add_to_waitlist') return Promise.resolve({ data: 'entry-id' });
    if (name === 'self_remove_my_waitlist') return Promise.resolve({ data: true });
    return Promise.resolve({ data: null });
  });
  const onAdded = vi.fn();
  render(<PublicAddToWaitlistDialog open onOpenChange={vi.fn()} restaurantId="restaurant-test" onAdded={onAdded} />);

  await waitFor(() => expect(screen.getByLabelText('Quantidade de pessoas')).toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: /^Entrar na Fila$/ }));
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Você está na fila!' })).toBeInTheDocument());
  expect(onAdded).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByRole('button', { name: 'Sair da Fila' }));
  await waitFor(() => expect(onAdded).toHaveBeenCalledTimes(2));
});
