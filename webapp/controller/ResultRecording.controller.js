sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, JSONModel) {
    "use strict";

    return Controller.extend("NEW_QUALITY.controller.ResultRecording", {
        onInit: function () {
            // Check authentication
            var sUser = sessionStorage.getItem("qualityUser");
            if (!sUser) {
                var oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("login");
                return;
            }

            // Initialize models
            var oViewModel = new JSONModel({
                showForm: false,
                newResult: {
                    InspectionLot: "",
                    CharacteristicNumber: "",
                    InspectedQuantity: 0,
                    DefectsFound: 0,
                    ResultValuation: "A",
                    Comments: ""
                }
            });
            this.getView().setModel(oViewModel);

            // Initialize result recording service
            var sServiceUrl = "/sap/opu/odata/sap/ZHS_RESULT_RECORDING_CDS/";
            var oResultModel = new sap.ui.model.odata.v2.ODataModel(sServiceUrl, {
                useBatch: false
            });
            this.getView().setModel(oResultModel, "resultModel");
            
            this.loadResultRecords();
        },

        loadResultRecords: function () {
            var oModel = this.getView().getModel("resultModel");
            
            oModel.read("/ZHS_RESULT_RECORDING", {
                success: function (oData) {
                    var aResults = oData.results.map(function (oResult) {
                        return {
                            InspectionLot: oResult.InspectionLot,
                            CharacteristicNumber: oResult.CharacteristicNumber,
                            Inspector: oResult.Inspector,
                            InspectedQuantity: oResult.InspectedQuantity,
                            DefectsFound: oResult.DefectsFound,
                            ResultValuation: oResult.ResultValuation,
                            RecordStatus: oResult.RecordStatus,
                            Comments: oResult.Comments,
                            CreatedOn: oResult.CreatedOn
                        };
                    });
                    
                    var oJSONModel = new JSONModel({ ZHS_RESULT_RECORDING: aResults });
                    this.getView().setModel(oJSONModel, "resultModel");
                }.bind(this),
                error: function () {
                    MessageToast.show("Error loading result records");
                }
            });
        },

        formatResultState: function (sResult) {
            switch (sResult) {
                case "A":
                    return "Success";
                case "R":
                    return "Error";
                default:
                    return "None";
            }
        },

        formatRecordStatus: function (sStatus) {
            switch (sStatus) {
                case "5":
                    return "Completed";
                case "1":
                    return "In Progress";
                default:
                    return "Open";
            }
        },

        onResultSelection: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("listItem");
            if (oSelectedItem) {
                var oContext = oSelectedItem.getBindingContext("resultModel");
                var sLotNumber = oContext.getProperty("InspectionLot");
                MessageToast.show("Selected Result for Lot: " + sLotNumber);
            }
        },

        onAddResult: function () {
            var oViewModel = this.getView().getModel();
            oViewModel.setProperty("/showForm", true);
        },

        onSaveResult: function () {
            var oViewModel = this.getView().getModel();
            var oNewResult = oViewModel.getProperty("/newResult");
            
            // Validate required fields
            if (!oNewResult.InspectionLot || !oNewResult.CharacteristicNumber) {
                MessageToast.show("Please fill all required fields");
                return;
            }

            // Simulate saving (in real scenario, this would be a POST to OData service)
            MessageToast.show("Result recorded successfully for Lot: " + oNewResult.InspectionLot);
            
            // Reset form
            oViewModel.setProperty("/newResult", {
                InspectionLot: "",
                CharacteristicNumber: "",
                InspectedQuantity: 0,
                DefectsFound: 0,
                ResultValuation: "A",
                Comments: ""
            });
            oViewModel.setProperty("/showForm", false);
            
            this.loadResultRecords();
        },

        onCancelResult: function () {
            var oViewModel = this.getView().getModel();
            oViewModel.setProperty("/showForm", false);
        },

        onRefresh: function () {
            this.loadResultRecords();
            MessageToast.show("Data refreshed");
        },

        onSideNavButtonPress: function () {
            var oSideNavigation = this.byId("sideNavigation");
            var bExpanded = oSideNavigation.getExpanded();
            oSideNavigation.setExpanded(!bExpanded);
        },

        onNavigate: function (oEvent) {
            var sKey = oEvent.getParameter("item").getKey();
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo(sKey);
        },

        onLogout: function () {
            sessionStorage.removeItem("qualityUser");
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("login");
            MessageToast.show("Logged out successfully");
        }
    });
});