import { layerFileNaming } from './layerFileNaming.js';
import { moduleEntry } from './moduleEntry.js';
import { noDetachedPromiseChain } from './noDetachedPromiseChain.js';
import { noDynamicImport } from './noDynamicImport.js';
import { oneExportPerFile } from './oneExportPerFile.js';
import { oneWorkflowPerHandler } from './oneWorkflowPerHandler.js';
import { orThrowNaming } from './orThrowNaming.js';
import { requireOnDelete } from './requireOnDelete.js';

export default {
  rules: {
    'layer-file-naming': layerFileNaming,
    'module-entry': moduleEntry,
    'no-detached-promise-chain': noDetachedPromiseChain,
    'no-dynamic-import': noDynamicImport,
    'one-export-per-file': oneExportPerFile,
    'one-workflow-per-handler': oneWorkflowPerHandler,
    'or-throw-naming': orThrowNaming,
    'require-on-delete': requireOnDelete
  }
};
