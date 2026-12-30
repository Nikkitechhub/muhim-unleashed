
this.aiController = new AIController({
  difficulty: "pro"
});

this.aiController.setWorld(this.world);

this.modeRouter.setAutoProvider(this.aiController);
