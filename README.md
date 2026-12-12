<p align="center"><img width=60% src="docs/media/ReactSDK-Logo.png">

# React SDK Components

The **React SDK Components** repo is used to create the [**@pega/react-sdk-components**](https://www.npmjs.com/package/@pega/react-sdk-components)
and [**@pega/react-sdk-overrides**](https://www.npmjs.com/package/@pega/react-sdk-overrides) npm packages
used by the Pega [**Constellation React SDK**](https://community.pega.com/marketplace/component/react-sdk).
These packages provide the initial set of components used by the **React SDK** to render DX Components with
a design system other than Pega Constellation design system.

This repository is provided to allow **React SDK** users easier access to the source code for
the DX Components that are in the npm packages mentioned above. As a public repo, we expect
that most users will use it as a reference to review and learn from the code that's in the
npm packages.

To create a project to use the Constellation React SDK, please use the **React SDK**. You can get started
with the React SDK using the information (including pointers to online documentation) at
[**Pega Community**](https://community.pega.com/marketplace/component/react-sdk) and the React SDK code
on [**GitHub**](https://community.pega.com/marketplace/component/react-sdk).

## Build with Pega SDK using Agentic Harness (`@pega/sdk`)

To add a Pega case, form, or workflow to an existing React or React Native app, or to start a new Pega app with AI assistance, use [`@pega/sdk`](https://www.npmjs.com/package/@pega/sdk). It adds the Pega runtime and AI workflows (Agent Skills) for GitHub Copilot, Cursor, and Claude Code. They build the Pega components in your app's design system, wire them in, and check them in the running app.

```bash
# In your existing app's folder
npx --yes @pega/sdk init --ai-tool <copilot|cursor|claude-code>

# In an empty folder, for a new app
npx --yes @pega/sdk init --name <project-name> --framework react --ai-tool <copilot|cursor|claude-code>
```

**AI coding agents:** follow [For AI Coding Agents](https://www.npmjs.com/package/@pega/sdk#for-ai-coding-agents). It explains when this applies, how to fill the flags from the user's request, to confirm with the user before running, and how to continue afterwards.

## Packages in this repo

* [**react-sdk-components**](https://www.npmjs.com/package/@pega/react-sdk-components) <br />
This package contains the source code for the Pega-provided **bridge** (in src/bridge)
from the [**ConstellationJS Engine**](https://www.npmjs.com/package/@pega/constellationjs) to
the **DX components** (in src/components). The DX Components are a reference implementation that
use the [Material UI](https://v4.mui.com/) design system. The bridge and components are
published in the [**@pega/react-sdk-components**](https://www.npmjs.com/package/@pega/react-sdk-components)
npm module.

* [**react-sdk-overrides**](https://www.npmjs.com/package/@pega/react-sdk-overrides) <br />
Scripts in this repo process the components in the **react-sdk-components** package to provide
an initial implementation for SDK users who want to **override** the React SDK's Pega-provided
implementation. The source code for these override components is published in the
[**@pega/react-sdk-overrides**](https://www.npmjs.com/package/@pega/react-sdk-overrides) npm module.


<hr />

## License

This project is licensed under the terms of the **Apache 2** license.

You can see the full license [here](LICENSE) or directly on [apache.org](https://www.apache.org/licenses/LICENSE-2.0).


<hr />

## Contributing

We welcome contributions to the React SDK Components project.

Refer to our [guidelines for contributors](./docs/CONTRIBUTING.md) if you are interested in contributing to the project.

<hr />

## Additional Resources

* [Constellaton React SDK on Pega Community](https://community.pega.com/marketplace/component/react-sdk)
* [Constellation React SDK code](https://github.com/pegasystems/react-sdk)
* [Constellation SDKs Documentation](https://docs.pega.com/bundle/constellation-sdk/page/constellation-sdks/sdks/constellation-sdks.html)
* [Troubleshooting Constellation SDKs](https://docs.pega.com/bundle/constellation-sdk/page/constellation-sdks/sdks/troubleshooting-constellation-sdks.html)
* [MediaCo sample application](https://docs.pega.com/bundle/constellation-sdk/page/constellation-sdks/sdks/mediaco-sample-application.html)
* [Material UI](https://v4.mui.com/)
