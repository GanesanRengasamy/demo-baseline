import { useState } from 'react';
import type { FC } from 'react';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import { TextBoxComponent } from '@syncfusion/ej2-react-inputs';
import PageHeader from '../components/PageHeader';
import assetsFixture from '../data/assets.json';
import type { Asset } from '../types/assets';

type FieldErrors = { assetId?: string; from?: string; to?: string };

const errorStyle = { margin: '4px 0 0', color: '#c62828' } as const;

const QuickHandover: FC = () => {
  const [assetId, setAssetId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [note, setNote] = useState('');
  const [savedMessage, setSavedMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saveError, setSaveError] = useState('');

  const saveHandover = (shouldPrint: boolean) => {
    const id = assetId.trim();
    const fromName = from.trim();
    const toName = to.trim();
    const nextErrors: FieldErrors = {};
    if (!id) nextErrors.assetId = 'Asset ID is required.';
    if (!fromName) nextErrors.from = 'From is required.';
    if (!toName) nextErrors.to = 'To is required.';
    if (fromName && toName && fromName.toLowerCase() === toName.toLowerCase()) {
      nextErrors.to = 'From and To cannot be the same person.';
    }
    const assets = (assetsFixture as { assets: Asset[] }).assets;
    const asset = id ? assets.find((item) => item.id === id) : undefined;
    if (id && !asset) nextErrors.assetId = `Asset ID "${id}" was not found.`;

    setSaveError('');
    setErrors(nextErrors);
    if (!asset || Object.keys(nextErrors).length > 0) {
      setSavedMessage('');
      return;
    }
    try {
      setSavedMessage(`Handover of ${asset.title} from ${fromName} to ${toName} saved.`);
      if (shouldPrint) {
        window.print();
      }
    } catch {
      setSavedMessage('');
      setSaveError('The handover could not be saved. Please try again.');
    }
  };

  return (
    <div className="page-shell">
      <PageHeader title="Quick handover" />
      <div className="e-card" style={{ padding: '20px', maxWidth: '520px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label htmlFor="quick-asset-id" style={{ display: 'block', marginBottom: '6px' }}>
              Asset ID
            </label>
            <TextBoxComponent
              id="quick-asset-id"
              value={assetId}
              input={(e) => setAssetId(e.value ?? '')}
              placeholder="e.g. A-00125"
            />
            {errors.assetId ? (
              <p role="alert" style={errorStyle}>
                {errors.assetId}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="quick-from" style={{ display: 'block', marginBottom: '6px' }}>
              From
            </label>
            <TextBoxComponent
              id="quick-from"
              value={from}
              input={(e) => setFrom(e.value ?? '')}
            />
            {errors.from ? (
              <p role="alert" style={errorStyle}>
                {errors.from}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="quick-to" style={{ display: 'block', marginBottom: '6px' }}>
              To
            </label>
            <TextBoxComponent
              id="quick-to"
              value={to}
              input={(e) => setTo(e.value ?? '')}
            />
            {errors.to ? (
              <p role="alert" style={errorStyle}>
                {errors.to}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="quick-note" style={{ display: 'block', marginBottom: '6px' }}>
              Note
            </label>
            <TextBoxComponent
              id="quick-note"
              value={note}
              input={(e) => setNote(e.value ?? '')}
            />
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
            <ButtonComponent isPrimary onClick={() => saveHandover(false)}>
              Save
            </ButtonComponent>
            <ButtonComponent onClick={() => saveHandover(true)}>
              Save and print
            </ButtonComponent>
          </div>
          {saveError ? (
            <p role="alert" style={errorStyle}>
              {saveError}
            </p>
          ) : null}
          {savedMessage ? <p style={{ margin: '6px 0 0' }}>{savedMessage}</p> : null}
        </div>
      </div>
    </div>
  );
};

export default QuickHandover;
