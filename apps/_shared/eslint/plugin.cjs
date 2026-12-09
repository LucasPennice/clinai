const isUseRefCall = (node) => {
  if (node?.type !== 'CallExpression') {
    return false;
  }

  const { callee } = node;

  if (callee.type === 'Identifier') {
    return callee.name === 'useRef';
  }

  return callee.type === 'MemberExpression' && callee.property.name === 'useRef';
};

const noRefSuffix = {
  meta: {
    type: 'suggestion',
    messages: {
      dropSuffix: 'Name the ref after what it holds: `{{suggestion}}` instead of `{{name}}`.'
    },
    schema: []
  },
  create(context) {
    return {
      VariableDeclarator(node) {
        const { id, init } = node;

        if (id.type !== 'Identifier' || !isUseRefCall(init)) {
          return;
        }

        if (!/.Ref$/.test(id.name)) {
          return;
        }

        context.report({
          node: id,
          messageId: 'dropSuffix',
          data: { name: id.name, suggestion: id.name.slice(0, -3) }
        });
      }
    };
  }
};

const PROMISE_HANDLER_METHODS = new Set(['then', 'catch']);
const INLINE_FUNCTION_TYPES = new Set(['ArrowFunctionExpression', 'FunctionExpression']);

const isForwardOrNoop = (fn) => {
  const { body } = fn;

  if (body.type === 'CallExpression') {
    return true;
  }

  if (body.type === 'Identifier' && body.name === 'undefined') {
    return true;
  }

  return body.type === 'BlockStatement' && body.body.length === 0;
};

const noInlinePromiseHandlers = {
  meta: {
    type: 'suggestion',
    messages: {
      nameHandler:
        'Declare the `.{{method}}` handler as a named function (`handleSuccess` / `handleError`) and pass it.'
    },
    schema: []
  },
  create(context) {
    return {
      CallExpression(node) {
        const { callee } = node;

        if (callee.type !== 'MemberExpression' || callee.computed) {
          return;
        }

        const method = callee.property.name;

        if (!PROMISE_HANDLER_METHODS.has(method)) {
          return;
        }

        node.arguments
          .filter((arg) => INLINE_FUNCTION_TYPES.has(arg.type) && !isForwardOrNoop(arg))
          .forEach((arg) => {
            context.report({ node: arg, messageId: 'nameHandler', data: { method } });
          });
      }
    };
  }
};

const RENDER_FUNCTION_NAME = /^render[A-Z]/;

const getCalleeName = (callee) => {
  if (callee.type === 'Identifier') {
    return callee.name;
  }

  return callee.type === 'MemberExpression' && !callee.computed ? callee.property.name : null;
};

const isRenderCall = (node) => {
  if (node?.type !== 'CallExpression') {
    return false;
  }

  return RENDER_FUNCTION_NAME.test(getCalleeName(node.callee) ?? '');
};

const noRenderCalls = {
  meta: {
    type: 'suggestion',
    messages: {
      extractComponent:
        'Extract `{{name}}` into a component and render it as `<Component />` instead of calling it in the return.'
    },
    schema: []
  },
  create(context) {
    const report = (node) => {
      context.report({
        node,
        messageId: 'extractComponent',
        data: { name: getCalleeName(node.callee) }
      });
    };

    return {
      JSXExpressionContainer(node) {
        if (isRenderCall(node.expression)) {
          report(node.expression);
        }
      },
      ReturnStatement(node) {
        if (isRenderCall(node.argument)) {
          report(node.argument);
        }
      }
    };
  }
};

const isComponentName = (name) => /^[A-Z]/.test(name ?? '');

const getFunctionName = (node) => {
  if (node.id) {
    return node.id.name;
  }

  const { parent } = node;

  return parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier'
    ? parent.id.name
    : null;
};

const noNullComponents = {
  meta: {
    type: 'suggestion',
    messages: {
      returnsNull:
        'Components must render something. Use a hook with an `isEnabled` param and an effect, or gate the parent with `&&`.'
    },
    schema: []
  },
  create(context) {
    const componentStack = [];

    const enter = (node) => {
      componentStack.push(isComponentName(getFunctionName(node)));
    };

    const leave = () => {
      componentStack.pop();
    };

    return {
      FunctionDeclaration: enter,
      'FunctionDeclaration:exit': leave,
      FunctionExpression: enter,
      'FunctionExpression:exit': leave,
      ArrowFunctionExpression: enter,
      'ArrowFunctionExpression:exit': leave,
      ReturnStatement(node) {
        const isNullReturn = node.argument?.type === 'Literal' && node.argument.value === null;

        if (isNullReturn && componentStack.at(-1)) {
          context.report({ node, messageId: 'returnsNull' });
        }
      }
    };
  }
};

const FUNCTION_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression'
]);
const EXPRESSION_WRAPPER_TYPES = new Set([
  'TSAsExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
  'ChainExpression'
]);
const HOOK_NAME = /^use[A-Z]/;

const unwrapExpression = (node) =>
  EXPRESSION_WRAPPER_TYPES.has(node?.type) ? unwrapExpression(node.expression) : node;

const getMemberRoot = (node) => {
  const expression = unwrapExpression(node);

  return expression?.type === 'MemberExpression' ? getMemberRoot(expression.object) : expression;
};

const toPosixPath = (filename) => filename.replaceAll('\\', '/');

const getBasename = (filename) => toPosixPath(filename).split('/').at(-1);

const findVariable = (scope, name) => {
  if (!scope) {
    return null;
  }

  return scope.set.get(name) ?? findVariable(scope.upper, name);
};

const resolveIdentifier = (sourceCode, identifier) =>
  findVariable(sourceCode.getScope(identifier), identifier.name);

const hasFunctionAncestor = (node) => {
  if (!node.parent) {
    return false;
  }

  return FUNCTION_TYPES.has(node.parent.type) || hasFunctionAncestor(node.parent);
};

const isHookCall = (node) =>
  node?.type === 'CallExpression' && HOOK_NAME.test(getCalleeName(node.callee) ?? '');

const collectWriteTargets = (node) => {
  if (!node) {
    return [];
  }

  if (node.type === 'ObjectPattern') {
    return node.properties.flatMap((property) =>
      collectWriteTargets(property.type === 'RestElement' ? property.argument : property.value)
    );
  }

  if (node.type === 'ArrayPattern') {
    return node.elements.flatMap(collectWriteTargets);
  }

  if (node.type === 'AssignmentPattern') {
    return collectWriteTargets(node.left);
  }

  if (node.type === 'RestElement') {
    return collectWriteTargets(node.argument);
  }

  return [node];
};

const REDUCERS_FILE = /^reducers\.ts$|Reducers\.ts$/;
const SETTER_NAME = /^set($|[A-Z])/;

const isStateMember = (target) => {
  const root = getMemberRoot(target);

  return (
    unwrapExpression(target).type === 'MemberExpression' &&
    root.type === 'Identifier' &&
    root.name === 'state'
  );
};

const isParameterRooted = (sourceCode, target) => {
  const root = getMemberRoot(target);

  if (root.type !== 'Identifier') {
    return false;
  }

  const variable = resolveIdentifier(sourceCode, root);

  return variable?.defs.some((def) => def.type === 'Parameter') ?? false;
};

const storeFileRoles = {
  meta: {
    type: 'problem',
    messages: {
      onlyReducersWrite: 'Only reducers write state.'
    },
    schema: []
  },
  create(context) {
    const { filename, sourceCode } = context;
    const basename = getBasename(filename);
    const isReducersFile = REDUCERS_FILE.test(basename);
    const isSelectorsFile = basename === 'selectors.ts';

    const isForbiddenWrite = (target) => {
      if (isSelectorsFile && isParameterRooted(sourceCode, target)) {
        return true;
      }

      return !isReducersFile && isStateMember(target);
    };

    const checkWrites = (node, targets) => {
      if (targets.some(isForbiddenWrite)) {
        context.report({ node, messageId: 'onlyReducersWrite' });
      }
    };

    return {
      AssignmentExpression(node) {
        checkWrites(node, collectWriteTargets(node.left));
      },
      UpdateExpression(node) {
        checkWrites(node, [node.argument]);
      },
      'UnaryExpression[operator="delete"]'(node) {
        checkWrites(node, [node.argument]);
      },
      CallExpression(node) {
        if (isSelectorsFile && SETTER_NAME.test(getCalleeName(node.callee) ?? '')) {
          context.report({ node, messageId: 'onlyReducersWrite' });
        }
      }
    };
  }
};

const ZUSTAND_STORE_SOURCES = new Set(['zustand', 'zustand/vanilla']);
const CREATE_STORE = 'createStore';

const isStoreFactoryFile = (filename) => {
  const posixPath = toPosixPath(filename);

  return posixPath.endsWith('/_Store/store.ts') || posixPath.includes('/apps/_shared/');
};

const storeCreatedInFactory = {
  meta: {
    type: 'problem',
    messages: {
      bornWithProvider: 'The store is born with its Provider: do not create it at module level.'
    },
    schema: []
  },
  create(context) {
    const isFactoryFile = isStoreFactoryFile(context.filename);
    const createStoreNames = new Set();
    const zustandNamespaces = new Set();
    const calls = [];

    const isCreateStoreCall = ({ callee }) => {
      if (callee.type === 'Identifier') {
        return createStoreNames.has(callee.name);
      }

      return (
        callee.type === 'MemberExpression' &&
        callee.object.type === 'Identifier' &&
        zustandNamespaces.has(callee.object.name) &&
        getCalleeName(callee) === CREATE_STORE
      );
    };

    return {
      ImportDeclaration(node) {
        if (!ZUSTAND_STORE_SOURCES.has(node.source.value)) {
          return;
        }

        node.specifiers.forEach((specifier) => {
          if (specifier.type === 'ImportNamespaceSpecifier') {
            zustandNamespaces.add(specifier.local.name);
          }

          if (specifier.type === 'ImportSpecifier' && specifier.imported.name === CREATE_STORE) {
            createStoreNames.add(specifier.local.name);
          }
        });
      },
      CallExpression(node) {
        calls.push(node);
      },
      'Program:exit'() {
        calls
          .filter(isCreateStoreCall)
          .filter((call) => !isFactoryFile || !hasFunctionAncestor(call))
          .forEach((call) => {
            context.report({ node: call, messageId: 'bornWithProvider' });
          });
      }
    };
  }
};

const DISPATCH_SUFFIX = /[a-z0-9]Dispatch$/;
const CONDITIONAL_TYPES = new Set([
  'IfStatement',
  'ConditionalExpression',
  'LogicalExpression',
  'SwitchStatement'
]);

const isDispatchName = (name) =>
  name === 'dispatch' || (DISPATCH_SUFFIX.test(name) && !HOOK_NAME.test(name));

const isDispatchCall = ({ callee }) => callee.type === 'Identifier' && isDispatchName(callee.name);

const isConditionalWithin = (node, fn) => {
  if (node.parent === fn) {
    return false;
  }

  return CONDITIONAL_TYPES.has(node.parent.type) || isConditionalWithin(node.parent, fn);
};

const singleDispatchPerHandler = {
  meta: {
    type: 'suggestion',
    messages: {
      moveToHook: 'This view coordinates several writes: that is logic. Move it to a named hook.'
    },
    schema: []
  },
  create(context) {
    const dispatchStack = [];

    const enter = () => {
      dispatchStack.push([]);
    };

    const leave = (fn) => {
      dispatchStack
        .pop()
        .filter((call, index) => index > 0 || isConditionalWithin(call, fn))
        .forEach((call) => {
          context.report({ node: call, messageId: 'moveToHook' });
        });
    };

    return {
      FunctionDeclaration: enter,
      'FunctionDeclaration:exit': leave,
      FunctionExpression: enter,
      'FunctionExpression:exit': leave,
      ArrowFunctionExpression: enter,
      'ArrowFunctionExpression:exit': leave,
      CallExpression(node) {
        if (dispatchStack.length > 0 && isDispatchCall(node)) {
          dispatchStack.at(-1).push(node);
        }
      }
    };
  }
};

const JSX_TYPES = new Set(['JSXElement', 'JSXFragment']);
const LOCAL_STATE_HOOKS = new Set(['useState', 'useReducer']);
const LOCAL_FUNCTION_HOOKS = new Set(['useCallback']);
const EVENT_PROP = /^on[A-Z]/;

const isJsxValue = (node) => {
  const expression = unwrapExpression(node);

  if (!expression) {
    return false;
  }

  if (expression.type === 'ConditionalExpression') {
    return isJsxValue(expression.consequent) || isJsxValue(expression.alternate);
  }

  if (expression.type === 'LogicalExpression') {
    return isJsxValue(expression.left) || isJsxValue(expression.right);
  }

  return JSX_TYPES.has(expression.type);
};

const collectOwnReturns = (node, visitorKeys) => {
  if (typeof node?.type !== 'string' || FUNCTION_TYPES.has(node.type)) {
    return [];
  }

  if (node.type === 'ReturnStatement') {
    return [node];
  }

  return (visitorKeys[node.type] ?? []).flatMap((key) =>
    [node[key]].flat().flatMap((child) => collectOwnReturns(child, visitorKeys))
  );
};

const returnsJsx = (fn, visitorKeys) => {
  if (fn.body.type !== 'BlockStatement') {
    return isJsxValue(fn.body);
  }

  return collectOwnReturns(fn.body, visitorKeys).some((statement) =>
    isJsxValue(statement.argument)
  );
};

const isInlineFunction = (node) => INLINE_FUNCTION_TYPES.has(node?.type);

const componentViewPurity = {
  meta: {
    type: 'suggestion',
    messages: {
      viewFromHook: "This is a view: state and events come from the component's hook."
    },
    schema: []
  },
  create(context) {
    const { sourceCode } = context;
    const componentByFunction = new Map();
    const functionStack = [];

    const isComponent = (fn) => {
      if (!componentByFunction.has(fn)) {
        componentByFunction.set(fn, returnsJsx(fn, sourceCode.visitorKeys));
      }

      return componentByFunction.get(fn);
    };

    const isInsideComponent = () => functionStack.some(isComponent);

    const isOwnedByComponent = () => functionStack.length > 0 && isComponent(functionStack.at(-1));

    const isSourceHookCall = (node) =>
      isHookCall(node) && !LOCAL_FUNCTION_HOOKS.has(getCalleeName(node.callee));

    const getDefinitions = (identifier) => resolveIdentifier(sourceCode, identifier)?.defs ?? [];

    const isComponentParameter = (def) => def.type === 'Parameter' && isComponent(def.node);

    const isPropsObject = (node) => {
      const expression = unwrapExpression(node);

      return (
        expression?.type === 'Identifier' &&
        getDefinitions(expression).some(
          (def) => isComponentParameter(def) && def.node.params.includes(def.name)
        )
      );
    };

    const isPropsAccess = (node) => {
      const expression = unwrapExpression(node);

      if (expression?.type === 'MemberExpression') {
        return isPropsObject(expression.object);
      }

      return isPropsObject(expression);
    };

    const isHookRooted = (node, visited) => {
      const expression = unwrapExpression(node);

      if (expression?.type === 'CallExpression') {
        return isSourceHookCall(expression);
      }

      if (expression?.type === 'MemberExpression') {
        return isHookRooted(expression.object, visited);
      }

      if (expression?.type !== 'Identifier' || visited.has(expression)) {
        return false;
      }

      visited.add(expression);

      return getDefinitions(expression).some(
        (def) => def.type === 'Variable' && isHookRooted(def.node.init, visited)
      );
    };

    const isDeclarableInit = (init) => isHookRooted(init, new Set()) || isPropsAccess(init);

    const isHandlerBinding = (identifier) =>
      getDefinitions(identifier).some(
        (def) =>
          isComponentParameter(def) || (def.type === 'Variable' && isDeclarableInit(def.node.init))
      );

    const report = (node) => {
      context.report({ node, messageId: 'viewFromHook' });
    };

    const enter = (fn) => {
      functionStack.push(fn);
    };

    const leave = () => {
      functionStack.pop();
    };

    return {
      FunctionDeclaration(node) {
        if (isOwnedByComponent()) {
          report(node);
        }

        enter(node);
      },
      'FunctionDeclaration:exit': leave,
      FunctionExpression: enter,
      'FunctionExpression:exit': leave,
      ArrowFunctionExpression: enter,
      'ArrowFunctionExpression:exit': leave,
      CallExpression(node) {
        if (LOCAL_STATE_HOOKS.has(getCalleeName(node.callee)) && isInsideComponent()) {
          report(node);
        }
      },
      VariableDeclarator(node) {
        if (isOwnedByComponent() && !isDeclarableInit(node.init)) {
          report(node);
        }
      },
      JSXAttribute(node) {
        if (node.name.type !== 'JSXIdentifier' || !EVENT_PROP.test(node.name.name)) {
          return;
        }

        if (node.value?.type !== 'JSXExpressionContainer' || !isInsideComponent()) {
          return;
        }

        const handler = unwrapExpression(node.value.expression);
        const isLocalHandler = handler.type === 'Identifier' && !isHandlerBinding(handler);

        if (isInlineFunction(handler) || isLocalHandler) {
          report(node);
        }
      }
    };
  }
};

const noHooksInAssembledComponent = {
  meta: {
    type: 'suggestion',
    messages: {
      onlyComposes: 'The assembled component only composes parts.'
    },
    schema: []
  },
  create(context) {
    return {
      CallExpression(node) {
        if (isHookCall(node)) {
          context.report({ node, messageId: 'onlyComposes' });
        }
      }
    };
  }
};

const TYPES_FOLDER_SOURCE = /\/_Types(\/|$)/;
const TYPE_DECLARATION_TYPES = new Set(['TSTypeAliasDeclaration', 'TSInterfaceDeclaration']);

const isTypeOnlyImport = (node) =>
  node.importKind === 'type' ||
  (node.specifiers.length > 0 &&
    node.specifiers.every((specifier) => specifier.importKind === 'type'));

const isTypeOnlyExport = (node) =>
  node.exportKind === 'type' ||
  (node.specifiers.length > 0 &&
    node.specifiers.every((specifier) => specifier.exportKind === 'type'));

const getExportedTypeNodes = (statement) => {
  if (statement.type === 'ExportDefaultDeclaration') {
    return TYPE_DECLARATION_TYPES.has(statement.declaration.type) ? [statement] : null;
  }

  if (statement.type !== 'ExportNamedDeclaration') {
    return TYPE_DECLARATION_TYPES.has(statement.type) ? [] : null;
  }

  if (statement.declaration) {
    return TYPE_DECLARATION_TYPES.has(statement.declaration.type) ? [statement] : null;
  }

  return !statement.source || isTypeOnlyExport(statement) ? statement.specifiers : null;
};

const typesFolderShape = {
  meta: {
    type: 'suggestion',
    messages: {
      oneTypePerFile: '`_Types/` holds one type per file. Enums go to `_Constants/`.',
      importType: 'Import types from `_Types/` with `import type`.'
    },
    schema: []
  },
  create(context) {
    const isTypesFile = toPosixPath(context.filename).includes('/_Types/');

    const checkTypesFileBody = (program) => {
      const exportedTypeNodes = program.body
        .filter((statement) => statement.type !== 'ImportDeclaration')
        .flatMap((statement) => {
          const exported = getExportedTypeNodes(statement);

          if (!exported) {
            context.report({ node: statement, messageId: 'oneTypePerFile' });
          }

          return exported ?? [];
        });

      exportedTypeNodes.slice(1).forEach((node) => {
        context.report({ node, messageId: 'oneTypePerFile' });
      });
    };

    return {
      Program(node) {
        if (isTypesFile) {
          checkTypesFileBody(node);
        }
      },
      ImportDeclaration(node) {
        if (isTypeOnlyImport(node)) {
          return;
        }

        if (TYPES_FOLDER_SOURCE.test(node.source.value)) {
          context.report({ node, messageId: 'importType' });
          return;
        }

        if (isTypesFile) {
          context.report({ node, messageId: 'oneTypePerFile' });
        }
      }
    };
  }
};

const TOOL_DIRECTIVE_COMMENT =
  /^\s*(eslint-disable|eslint-enable|eslint\s|global\s|@ts-|prettier-ignore|@generated|\/\s*<reference)/;

const noComments = {
  meta: {
    type: 'suggestion',
    messages: {
      removeComment:
        'Remove the comment: name, structure and types explain the code. Rename or extract instead.'
    },
    schema: []
  },
  create(context) {
    return {
      Program() {
        context.sourceCode
          .getAllComments()
          .filter((comment) => !TOOL_DIRECTIVE_COMMENT.test(comment.value))
          .forEach((comment) => context.report({ loc: comment.loc, messageId: 'removeComment' }));
      }
    };
  }
};

const READ_HOOK_FILE = /^use(Get|Fetch)[A-Z]\w*\.tsx?$|^use\w+Query\.tsx?$/;
const MUTATION_WRAPPER_SOURCE = /\/data\/api\/useMutation$/;

const noReadMutations = {
  meta: {
    type: 'problem',
    messages: {
      useQuery:
        'A read is a query: build `{{hook}}` on `data/api/useQuery` and keep its data in the cache, not on `useMutation`.'
    },
    schema: []
  },
  create(context) {
    const basename = getBasename(context.filename);

    if (!READ_HOOK_FILE.test(basename)) {
      return {};
    }

    return {
      ImportDeclaration(node) {
        if (!MUTATION_WRAPPER_SOURCE.test(node.source.value)) {
          return;
        }

        context.report({
          node,
          messageId: 'useQuery',
          data: { hook: basename.replace(/\.tsx?$/, '') }
        });
      }
    };
  }
};

const ORCHESTRATION_HOOKS = new Set([
  'useState',
  'useReducer',
  'useRef',
  'useEffect',
  'useLayoutEffect'
]);
const UI_SERVICE_SOURCE = /\/infra\/services\//;

const apiHooksTransportOnly = {
  meta: {
    type: 'problem',
    messages: {
      uiService:
        'A `data/api` hook only talks to the server. Snackbars, alerts and other UI services belong to the `data/domain` or feature hook that calls it.',
      localState:
        'A `data/api` hook only talks to the server. Move `{{hook}}` and the orchestration around it to a `data/domain` hook.'
    },
    schema: []
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        if (UI_SERVICE_SOURCE.test(node.source.value)) {
          context.report({ node, messageId: 'uiService' });
          return;
        }

        if (node.source.value !== 'react') {
          return;
        }

        node.specifiers
          .filter(
            (specifier) =>
              specifier.type === 'ImportSpecifier' &&
              ORCHESTRATION_HOOKS.has(specifier.imported.name)
          )
          .forEach((specifier) =>
            context.report({
              node: specifier,
              messageId: 'localState',
              data: { hook: specifier.imported.name }
            })
          );
      }
    };
  }
};

const SHARED_VALUE_MEMBERS = ['value', 'get', 'set', 'modify', 'addListener', 'removeListener'];

const isSharedValueType = (type) =>
  SHARED_VALUE_MEMBERS.every((member) => type.getProperty(member) !== undefined);

const isStatement = (node) => node.parent.type === 'ExpressionStatement';

const noSharedValueProperty = {
  meta: {
    type: 'problem',
    fixable: 'code',
    messages: {
      read: 'Read a shared value with `.get()`: the React Compiler cannot follow `.value`.',
      write: 'Write a shared value with `.set()`: the React Compiler cannot follow `.value`.',
      nested:
        'Change a shared value with `.set()` or `.modify()`, never by mutating what `.value` holds.'
    },
    schema: []
  },
  create(context) {
    const { sourceCode } = context;
    const services = sourceCode.parserServices;

    if (!services?.program) {
      return {};
    }

    const checker = services.program.getTypeChecker();

    const isSharedValue = (node) =>
      isSharedValueType(checker.getNonNullableType(services.getTypeAtLocation(node)));

    const getAssignmentTarget = (node) => {
      const { parent } = node;

      if (parent.type === 'AssignmentExpression' && parent.left === node) return parent;
      if (parent.type === 'UpdateExpression') return parent;

      return null;
    };

    const isNestedMutation = (node) => {
      let current = node;

      while (current.parent.type === 'MemberExpression' && current.parent.object === current) {
        current = current.parent;
      }

      return current !== node && getAssignmentTarget(current) !== null;
    };

    const fixWrite = (assignment, objectText) => (fixer) => {
      if (!isStatement(assignment)) return null;

      if (assignment.type === 'UpdateExpression') {
        const operator = assignment.operator === '++' ? '+' : '-';

        return fixer.replaceText(
          assignment,
          `${objectText}.set(${objectText}.get() ${operator} 1)`
        );
      }

      const valueText = sourceCode.getText(assignment.right);

      if (assignment.operator === '=') {
        return fixer.replaceText(assignment, `${objectText}.set(${valueText})`);
      }

      const operator = assignment.operator.slice(0, -1);

      return fixer.replaceText(
        assignment,
        `${objectText}.set(${objectText}.get() ${operator} (${valueText}))`
      );
    };

    return {
      'MemberExpression[computed=false][property.name="value"]'(node) {
        if (!isSharedValue(node.object)) return;

        const objectText = sourceCode.getText(node.object);

        if (isNestedMutation(node)) {
          context.report({ node, messageId: 'nested' });
          return;
        }

        const assignment = getAssignmentTarget(node);

        if (assignment) {
          context.report({ node, messageId: 'write', fix: fixWrite(assignment, objectText) });
          return;
        }

        context.report({
          node,
          messageId: 'read',
          fix: (fixer) => fixer.replaceText(node, `${objectText}${node.optional ? '?.' : '.'}get()`)
        });
      }
    };
  }
};

module.exports = {
  rules: {
    'no-shared-value-property': noSharedValueProperty,
    'no-comments': noComments,
    'no-read-mutations': noReadMutations,
    'api-hooks-transport-only': apiHooksTransportOnly,
    'no-ref-suffix': noRefSuffix,
    'no-inline-promise-handlers': noInlinePromiseHandlers,
    'no-render-calls': noRenderCalls,
    'no-null-components': noNullComponents,
    'store-file-roles': storeFileRoles,
    'store-created-in-factory': storeCreatedInFactory,
    'single-dispatch-per-handler': singleDispatchPerHandler,
    'component-view-purity': componentViewPurity,
    'no-hooks-in-assembled-component': noHooksInAssembledComponent,
    'types-folder-shape': typesFolderShape
  }
};
