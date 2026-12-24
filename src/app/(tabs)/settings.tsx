import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';

export default function SettingsScreen() {
  return (
    <Screen title="Settings" subtitle="App information and your data.">
      <Card
        icon="information-circle"
        title="About"
        description="RealityCheck helps you examine the evidence behind a claim. It does not search the internet."
      />
    </Screen>
  );
}
