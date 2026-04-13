import { SectionHeader } from "../components/SectionHeader.js";
import { ChangePasswordCard } from "../components/ChangePasswordCard.js";
import { useUiConfig } from "../features/config/UiConfigContext.js";

export function SettingsPage() {
  const { config } = useUiConfig();

  return (
    <div className="page-stack">
      <SectionHeader
        title="Settings"
        description="Manage your account and configure workspace preferences."
      />
      {(config?.settingsSections ?? []).map((section) => (
        <section className="panel" key={section.title}>
          <h2>{section.title}</h2>
          <ul className="plain-list">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
      <ChangePasswordCard />
    </div>
  );
}
