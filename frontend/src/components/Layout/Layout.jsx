import { useCallback, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Box, Button, LegacyStack, Page, Popover, ActionList } from '@shopify/polaris';
import { ProfileMinor } from '@shopify/polaris-icons';

const NAV = [
  { path: '/', label: 'All orders' },
  { path: '/attention-required', label: 'Attention required' },
  { path: '/features', label: 'Enable/disable features' },
  { path: '/configuration', label: 'Configuration' },
];

export default function Layout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const toggleUserMenu = useCallback(() => setUserMenuOpen((o) => !o), []);

  return (
    <Box minHeight="100vh" background="bg">
      <Box
        background="bg-surface"
        paddingBlockStart="400"
        paddingBlockEnd="400"
        paddingInlineStart="500"
        paddingInlineEnd="500"
        borderBlockEndWidth="025"
        borderColor="border"
      >
        <LegacyStack distribution="equalSpacing" alignment="center">
          <LegacyStack.Item fill>
            <LegacyStack spacing="tight" wrap={false}>
              {NAV.map(({ path, label }) => (
                <Button key={path} outline pressed={pathname === path} onClick={() => navigate(path)}>
                  {label}
                </Button>
              ))}
            </LegacyStack>
          </LegacyStack.Item>
          <Popover
            active={userMenuOpen}
            activator={
              <Button onClick={toggleUserMenu} outline icon={ProfileMinor} accessibilityLabel="User menu" />
            }
            autofocusTarget="first-node"
            onClose={toggleUserMenu}
          >
            <ActionList
              items={[
                {
                  content: 'Account',
                  onAction: () => setUserMenuOpen(false),
                },
                {
                  content: 'Log out',
                  onAction: () => setUserMenuOpen(false),
                },
              ]}
            />
          </Popover>
        </LegacyStack>
      </Box>

      <Page title="Order management automation" fullWidth divider>
        <Outlet />
      </Page>
    </Box>
  );
}
