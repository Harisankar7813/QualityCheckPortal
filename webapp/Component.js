sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"NEW_QUALITY/model/models"
], function (UIComponent, Device, models) {
	"use strict";

	return UIComponent.extend("NEW_QUALITY.Component", {

		metadata: {
			manifest: "json"
		},

		init: function () {
			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);

			// enable routing
			this.getRouter().initialize();

			// set the device model
			this.setModel(models.createDeviceModel(), "device");
		}
	});
});