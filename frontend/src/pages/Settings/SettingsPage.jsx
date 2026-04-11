import { useCallback, useEffect, useState } from 'react';
import {
  Card,
  IndexTable,
  LegacyStack,
  Select,
  Text,
  Checkbox,
} from '@shopify/polaris';
import { api } from '../../services/api.js';
import { createFrontendSocket } from '../../services/socket.js';

const departments = [
  { label: 'Unassigned', value: '' },
  { label: 'DM', value: 'dm' },
  { label: 'Confectionery', value: 'confectionery' },
  { label: 'Design', value: 'design' },
];

export default function SettingsPage() {
  const [printers, setPrinters] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const { data } = await api.get('/printers');
      setPrinters(data.data || []);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load printers');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const socket = createFrontendSocket();
    socket.on('printers_updated', load);
    return () => socket.disconnect();
  }, [load]);

  const assign = async (printerId, value) => {
    await api.patch(`/printers/${printerId}/assign`, { department: value || null });
    await load();
  };

  const toggleActive = async (printerId, checked) => {
    await api.patch(`/printers/${printerId}/active`, { is_active: checked });
    await load();
  };

  const resourceName = { singular: 'printer', plural: 'printers' };

  const rowMarkup = printers.map((p, index) => (
    <IndexTable.Row id={String(p.printer_id)} key={p.printer_id} position={index}>
      <IndexTable.Cell>
        <Text as="span" fontWeight="semibold">
          {p.printer_name}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>{p.machine_id}</IndexTable.Cell>
      <IndexTable.Cell>{p.status}</IndexTable.Cell>
      <IndexTable.Cell>
        <Checkbox
          label="Active"
          checked={p.is_active}
          onChange={(checked) => toggleActive(p.printer_id, checked)}
        />
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Select
          label="Department"
          labelHidden
          options={departments}
          value={p.assigned_department || ''}
          onChange={(v) => assign(p.printer_id, v)}
        />
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <LegacyStack vertical>
      {error && (
        <Text as="p" tone="critical">
          {error}
        </Text>
      )}
      <Text as="p" tone="subdued">
        Assign printers synced from the Electron print agent to each department.
      </Text>
      <Card padding="0">
        <IndexTable
          resourceName={resourceName}
          itemCount={printers.length}
          selectedItemsCount={0}
          selectable={false}
          headings={[
            { title: 'Printer' },
            { title: 'Machine' },
            { title: 'Status' },
            { title: 'Active' },
            { title: 'Department' },
          ]}
        >
          {rowMarkup}
        </IndexTable>
      </Card>
    </LegacyStack>
  );
}
