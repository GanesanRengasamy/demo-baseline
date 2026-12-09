import { useCallback, useRef } from 'react';
import type { FC } from 'react';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import {
  ColumnDirective,
  ColumnsDirective,
  ExcelExport,
  Filter,
  GridComponent,
  Inject,
  Sort,
  VirtualScroll,
} from '@syncfusion/ej2-react-grids';
import PageHeader from '../components/PageHeader';
import useAssetHistoryData from '../components/assetHistory/useAssetHistoryData';
import { formatDate } from '../utils/formatDate';
import type { AssetHistoryEvent } from '../types/assetHistory';

const dateAccessor = (_field: string, data: object) =>
  formatDate((data as AssetHistoryEvent).date);

const AssetHistory: FC = () => {
  const gridRef = useRef<GridComponent | null>(null);
  const rows = useAssetHistoryData();

  const handleExport = useCallback(() => {
    gridRef.current?.excelExport({ fileName: 'asset-history.xlsx' });
  }, []);

  return (
    <div className="page-asset-history">
      <PageHeader title="Asset history" description="Every event for every asset" />
      <div style={{ margin: '0 0 12px' }}>
        <ButtonComponent cssClass="e-primary" onClick={handleExport}>
          Export to Excel
        </ButtonComponent>
      </div>
      <GridComponent
        ref={gridRef}
        dataSource={rows}
        height={600}
        rowHeight={36}
        enableVirtualization={true}
        allowSorting={true}
        allowFiltering={true}
        allowExcelExport={true}
        filterSettings={{ type: 'Excel' }}
      >
        <ColumnsDirective>
          <ColumnDirective field="id" headerText="ID" width={110} isPrimaryKey={true} />
          <ColumnDirective field="assetId" headerText="Asset ID" width={110} />
          <ColumnDirective field="assetName" headerText="Asset" width={200} />
          <ColumnDirective field="event" headerText="Event" width={120} />
          <ColumnDirective field="date" headerText="Date" width={170} valueAccessor={dateAccessor} />
          <ColumnDirective field="user" headerText="User" width={150} />
          <ColumnDirective field="location" headerText="Location" width={160} />
          <ColumnDirective field="note" headerText="Note" width={260} />
        </ColumnsDirective>
        <Inject services={[VirtualScroll, Sort, Filter, ExcelExport]} />
      </GridComponent>
    </div>
  );
};

export default AssetHistory;
