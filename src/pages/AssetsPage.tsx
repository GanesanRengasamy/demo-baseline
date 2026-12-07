import {
  ColumnDirective,
  ColumnsDirective,
  GridComponent,
  Filter,
  Inject,
  Page,
  Sort,
} from '@syncfusion/ej2-react-grids'
import { assets } from '../data/assets'

export default function AssetsPage() {
  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Assets</h1>
      <GridComponent
        dataSource={assets}
        allowSorting
        allowFiltering
        allowPaging
        pageSettings={{ pageSize: 20 }}
        filterSettings={{ type: 'Excel' }}
      >
        <ColumnsDirective>
          <ColumnDirective field="tag" headerText="Tag" width="110" />
          <ColumnDirective field="name" headerText="Name" width="180" />
          <ColumnDirective field="type" headerText="Type" width="110" />
          <ColumnDirective field="owner" headerText="Owner" width="150" />
          <ColumnDirective field="status" headerText="Status" width="110" />
          <ColumnDirective field="location" headerText="Location" width="130" />
        </ColumnsDirective>
        <Inject services={[Sort, Filter, Page]} />
      </GridComponent>
    </section>
  )
}
