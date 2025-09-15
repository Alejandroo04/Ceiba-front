/**
 * Utilidades de testing reutilizables siguiendo principios SOLID
 * Single Responsibility: Cada helper tiene una responsabilidad específica
 */

import { ComponentFixture } from '@angular/core/testing';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

/**
 * Helper para búsqueda de elementos DOM
 */
export class DOMTestHelper {
  static getElementById<T>(fixture: ComponentFixture<T>, id: string): HTMLElement | null {
    const debugElement = fixture.debugElement.query(By.css(`#${id}`));
    return debugElement ? debugElement.nativeElement : null;
  }

  static getElementBySelector<T>(fixture: ComponentFixture<T>, selector: string): HTMLElement | null {
    const debugElement = fixture.debugElement.query(By.css(selector));
    return debugElement ? debugElement.nativeElement : null;
  }

  static getElementsBySelector<T>(fixture: ComponentFixture<T>, selector: string): HTMLElement[] {
    const debugElements = fixture.debugElement.queryAll(By.css(selector));
    return debugElements.map(de => de.nativeElement);
  }

  static triggerEvent<T>(fixture: ComponentFixture<T>, selector: string, eventType: string, eventData?: any): void {
    const element = this.getElementBySelector(fixture, selector);
    if (element) {
      const event = new Event(eventType, { bubbles: true });
      if (eventData) {
        Object.assign(event, eventData);
      }
      element.dispatchEvent(event);
      fixture.detectChanges();
    }
  }
}

/**
 * Helper para interacciones con formularios
 */
export class FormTestHelper {
  static setInputValue<T>(fixture: ComponentFixture<T>, inputId: string, value: string): void {
    const input = DOMTestHelper.getElementById(fixture, inputId) as HTMLInputElement;
    if (input) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
      fixture.detectChanges();
    }
  }

  static clickButton<T>(fixture: ComponentFixture<T>, buttonId: string): void {
    const button = DOMTestHelper.getElementById(fixture, buttonId) as HTMLButtonElement;
    if (button) {
      button.click();
      fixture.detectChanges();
    }
  }

  static submitForm<T>(fixture: ComponentFixture<T>, formSelector: string): void {
    const form = DOMTestHelper.getElementBySelector(fixture, formSelector) as HTMLFormElement;
    if (form) {
      form.dispatchEvent(new Event('submit', { bubbles: true }));
      fixture.detectChanges();
    }
  }
}

/**
 * Helper para pruebas asíncronas
 */
export class AsyncTestHelper {
  static async waitForAsync(ms: number = 0): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  static async waitForCondition(condition: () => boolean, timeout: number = 1000): Promise<boolean> {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      if (condition()) {
        return true;
      }
      await this.waitForAsync(10);
    }
    return false;
  }
}

/**
 * Helper para validaciones comunes
 */
export class ValidationTestHelper {
  static expectElementToExist<T>(fixture: ComponentFixture<T>, selector: string): void {
    const element = DOMTestHelper.getElementBySelector(fixture, selector);
    expect(element).toBeTruthy();
  }

  static expectElementToHaveText<T>(fixture: ComponentFixture<T>, selector: string, expectedText: string): void {
    const element = DOMTestHelper.getElementBySelector(fixture, selector);
    expect(element?.textContent?.trim()).toBe(expectedText);
  }

  static expectElementToHaveClass<T>(fixture: ComponentFixture<T>, selector: string, className: string): void {
    const element = DOMTestHelper.getElementBySelector(fixture, selector);
    expect(element?.classList.contains(className)).toBeTruthy();
  }

  static expectFormControlToBeInvalid<T>(fixture: ComponentFixture<T>, inputId: string): void {
    const input = DOMTestHelper.getElementById(fixture, inputId) as HTMLInputElement;
    expect(input?.classList.contains('is-invalid') || input?.classList.contains('ng-invalid')).toBeTruthy();
  }

  static expectFormControlToBeValid<T>(fixture: ComponentFixture<T>, inputId: string): void {
    const input = DOMTestHelper.getElementById(fixture, inputId) as HTMLInputElement;
    expect(input?.classList.contains('is-valid') || input?.classList.contains('ng-valid')).toBeTruthy();
  }
}