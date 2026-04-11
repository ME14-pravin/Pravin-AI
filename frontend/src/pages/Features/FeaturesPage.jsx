import { useEffect, useState } from 'react';
import { Card, LegacyStack, Checkbox, Text } from '@shopify/polaris';

const STORAGE_KEYS = {
  realtime: 'oma_feature_realtime',
  sound: 'oma_feature_sound',
  compact: 'oma_feature_compact',
};

export default function FeaturesPage() {
  const [flags, setFlags] = useState({
    realtime: true,
    sound: false,
    compact: false,
  });

  useEffect(() => {
    setFlags({
      realtime: localStorage.getItem(STORAGE_KEYS.realtime) !== 'false',
      sound: localStorage.getItem(STORAGE_KEYS.sound) === 'true',
      compact: localStorage.getItem(STORAGE_KEYS.compact) === 'true',
    });
  }, []);

  const toggle = (key) => {
    const next = !flags[key];
    setFlags((f) => ({ ...f, [key]: next }));
    localStorage.setItem(STORAGE_KEYS[key], String(next));
  };

  return (
    <LegacyStack vertical>
      <Text as="p" tone="subdued">
        Local UI preferences stored in this browser.
      </Text>
      <Card>
        <LegacyStack vertical>
          <Checkbox label="Live status updates" checked={flags.realtime} onChange={() => toggle('realtime')} />
          <Checkbox label="Sound alerts" checked={flags.sound} onChange={() => toggle('sound')} />
          <Checkbox label="Compact table" checked={flags.compact} onChange={() => toggle('compact')} />
        </LegacyStack>
      </Card>
    </LegacyStack>
  );
}
