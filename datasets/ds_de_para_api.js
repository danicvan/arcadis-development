function createDataset(fields, constraints, sortFields) {
	var dataset = DatasetBuilder.newDataset();

	dataset.addColumn("DATASET_DE", DatasetFieldType.STRING);
	dataset.addColumn("DATASET_PARA", DatasetFieldType.STRING);

	dataset.addRow(new Array("ds_001", "ds_start_process_fluig"));
	dataset.addRow(new Array("ds_002", ""));
	dataset.addRow(new Array("ds_003", ""));
	dataset.addRow(new Array("ds_004", ""));

	return dataset;
};