import { Badge, Button, LegacyStack, Text } from '@shopify/polaris';
import { api } from '../../services/api.js';

function badgeForStatus(status) {
  switch (status) {
    case 'PENDING':
      return <Badge status="attention">{status}</Badge>;
    case 'IN-PROGRESS':
      return <Badge status="info">{status}</Badge>;
    case 'SUCCESS':
      return <Badge status="success">{status}</Badge>;
    case 'FAILED':
      return <Badge status="critical">{status}</Badge>;
    case 'NA':
    default:
      return (
        <Text as="span" tone="subdued" variant="bodySm">
          NA
        </Text>
      );
  }
}

export function DepartmentColumn({ orderId, dept, status, disabled, onRefresh, apiBase }) {
  const print = async (type = 'standard') => {
    await api.post(`/orders/${encodeURIComponent(orderId)}/departments/${dept}/print`, { type });
    onRefresh?.();
  };
  const retry = async () => {
    await api.post(`/orders/${encodeURIComponent(orderId)}/departments/${dept}/retry`, {});
    onRefresh?.();
  };
  const download = () => {
    const base = apiBase || api.defaults.baseURL || '';
    window.open(`${base}/orders/${encodeURIComponent(orderId)}/departments/${dept}/download-pdf`, '_blank');
  };

  const isNa = status === 'NA';
  const isPending = status === 'PENDING';
  const isProgress = status === 'IN-PROGRESS';
  const isSuccess = status === 'SUCCESS';
  const isFailed = status === 'FAILED';

  return (
    <LegacyStack vertical spacing="tight">
      {badgeForStatus(status)}
      <LegacyStack spacing="extraTight" wrap>
        {isPending && (
          <Button size="slim" disabled={disabled} onClick={() => print('standard')}>
            Print
          </Button>
        )}
        {isProgress && (
          <Button size="slim" loading disabled>
            Printing
          </Button>
        )}
        {isSuccess && (
          <Button size="slim" onClick={download}>
            Download
          </Button>
        )}
        {isFailed && (
          <>
            <Button size="slim" disabled={disabled} onClick={retry}>
              Retry
            </Button>
            <Button size="slim" onClick={download}>
              Download
            </Button>
          </>
        )}
        {isNa && (
          <Text as="span" tone="subdued" variant="bodySm">
            —
          </Text>
        )}
      </LegacyStack>
    </LegacyStack>
  );
}
