import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

/** Shown if the content can't be fetched from Sanity (offline, bad config, unpublished documents). */
export class ContentErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p className="grid min-h-screen place-items-center px-6 text-center text-lg text-cream/85">
        Something went wrong loading the page. Please refresh to try again.
      </p>
    );
  }
}
