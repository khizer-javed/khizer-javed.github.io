"use client";

import { Component, type ReactNode } from "react";

/** A demo that breaks in some browser must not take the page down with it: its cover picture shows instead. */
export class DemoGuard extends Component<{ fallback: ReactNode; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    return this.state.broken ? this.props.fallback : this.props.children;
  }
}
