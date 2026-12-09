import { useState } from 'react';
import type { FC } from 'react';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import { TextBoxComponent } from '@syncfusion/ej2-react-inputs';
import PageHeader from '../components/PageHeader';
import assetsFixture from '../data/assets.json';
import type { Asset } from '../types/assets';

const QuickHandover: FC = () => {
  const [assetId, setAssetId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [note, setNote] = useState('');
  const [savedMessage, setSavedMessage] = useState('');

  const handleSave = () => {
    const id = assetId.trim();
    if (!id || !from.trim() || !to.trim()) {
      return;
    }
    const assets = (assetsFixture as { assets: Asset[] }).assets;
    const asset = assets.find((item) => item.id === id);
    if (!asset) {
      return;
    }
    setSavedMessage(`Handover of ${asset.title} from ${from.trim()} to ${to.trim()} saved.`);
  };

  const handleSaveAndPrint = () => {
    const id = assetId.trim();
    if (!id || !from.trim() || !to.trim()) {
      return;
    }
    const assets = (assetsFixture as { assets: Asset[] }).assets;
    const asset = assets.find((item) => item.id === id);
    if (!asset) {
      return;
    }
    setSavedMessage(`Handover of ${asset.title} from ${from.trim()} to ${to.trim()} saved.`);
    window.print();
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
            <ButtonComponent isPrimary onClick={handleSave}>
              Save
            </ButtonComponent>
            <ButtonComponent onClick={handleSaveAndPrint}>
              Save and print
            </ButtonComponent>
          </div>
          {savedMessage ? <p style={{ margin: '6px 0 0' }}>{savedMessage}</p> : null}
        </div>
      </div>
    </div>
  );
};

export default QuickHandover;
