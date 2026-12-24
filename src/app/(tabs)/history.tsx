import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';

export default function HistoryScreen() {
  return (
    <Screen title="History" subtitle="Your past investigations, stored on this phone.">
      <Card
        icon="file-tray"
        title="Nothing here yet"
        description="Saving investigations is not built yet."
      />
    </Screen>
  );
}
